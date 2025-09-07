// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract VoiceID721 is ERC721, Ownable {
    uint256 private _nextTokenId = 1;
    
    // Mapping from token ID to voice embedding hash
    mapping(uint256 => string) private _voiceEmbeddings;
    
    // Mapping from voice embedding hash to token ID
    mapping(string => uint256) private _embeddingToTokenId;
    
    // Mapping to check if a wallet already has a VoiceID
    mapping(address => uint256) private _walletToTokenId;
    
    event VoiceIDMinted(address indexed to, uint256 indexed tokenId, string embeddingHash);
    
    constructor() ERC721("VoiceID", "VID") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a new VoiceID token with voice embedding
     * @param to The address to mint the token to
     * @param embeddingHash The hash of the voice embedding
     */
    function mintVoiceID(address to, string memory embeddingHash) public onlyOwner returns (uint256) {
        require(bytes(embeddingHash).length > 0, "VoiceID: empty embedding hash");
        require(_embeddingToTokenId[embeddingHash] == 0, "VoiceID: embedding already exists");
        require(_walletToTokenId[to] == 0, "VoiceID: wallet already has VoiceID");
        
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        
        _voiceEmbeddings[tokenId] = embeddingHash;
        _embeddingToTokenId[embeddingHash] = tokenId;
        _walletToTokenId[to] = tokenId;
        
        emit VoiceIDMinted(to, tokenId, embeddingHash);
        return tokenId;
    }
    
    /**
     * @dev Get voice embedding hash for a token ID
     */
    function getVoiceEmbedding(uint256 tokenId) public view returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "VoiceID: token does not exist");
        return _voiceEmbeddings[tokenId];
    }
    
    /**
     * @dev Get token ID for a voice embedding hash
     */
    function getTokenIdByEmbedding(string memory embeddingHash) public view returns (uint256) {
        return _embeddingToTokenId[embeddingHash];
    }
    
    /**
     * @dev Get token ID for a wallet address
     */
    function getTokenIdByWallet(address wallet) public view returns (uint256) {
        return _walletToTokenId[wallet];
    }
    
    /**
     * @dev Verify if a voice embedding belongs to a specific address
     */
    function verifyVoiceOwnership(address owner, string memory embeddingHash) public view returns (bool) {
        uint256 tokenId = _embeddingToTokenId[embeddingHash];
        return tokenId != 0 && _ownerOf(tokenId) == owner;
    }
    
    /**
     * @dev Override transfer functions to make tokens soulbound
     */
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert("VoiceID: soulbound token cannot be transferred");
        }
        return super._update(to, tokenId, auth);
    }
}