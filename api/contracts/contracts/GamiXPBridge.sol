// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract GamiXPBridge is Ownable, ReentrancyGuard {
    // Mapping from user address to their total XP
    mapping(address => uint256) public userXP;
    
    // Mapping from user address to their claimable $GAMI tokens
    mapping(address => uint256) public claimableGAMI;
    
    // XP to $GAMI conversion rate (1 XP = 0.001 $GAMI)
    uint256 public constant XP_TO_GAMI_RATE = 1000;
    
    // Events
    event XPUpdated(address indexed user, uint256 newXP);
    event GAMIClaimed(address indexed user, uint256 amount);
    event XPToGAMIConverted(address indexed user, uint256 xpAmount, uint256 gamiAmount);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev Update user's XP (only owner/backend can call this)
     * @param user The user's address
     * @param newXP The new total XP amount
     */
    function updateUserXP(address user, uint256 newXP) external onlyOwner {
        require(user != address(0), "GamiXPBridge: invalid user address");
        
        uint256 oldXP = userXP[user];
        userXP[user] = newXP;
        
        emit XPUpdated(user, newXP);
    }
    
    /**
     * @dev Add XP to a user (convenience function)
     * @param user The user's address
     * @param xpAmount The amount of XP to add
     */
    function addUserXP(address user, uint256 xpAmount) external onlyOwner {
        require(user != address(0), "GamiXPBridge: invalid user address");
        require(xpAmount > 0, "GamiXPBridge: XP amount must be positive");
        
        userXP[user] += xpAmount;
        emit XPUpdated(user, userXP[user]);
    }
    
    /**
     * @dev Convert XP to claimable $GAMI tokens
     * @param xpAmount The amount of XP to convert
     */
    function convertXPToGAMI(uint256 xpAmount) external {
        require(xpAmount > 0, "GamiXPBridge: XP amount must be positive");
        require(userXP[msg.sender] >= xpAmount, "GamiXPBridge: insufficient XP");
        
        uint256 gamiAmount = xpAmount / XP_TO_GAMI_RATE;
        require(gamiAmount > 0, "GamiXPBridge: conversion results in 0 GAMI");
        
        userXP[msg.sender] -= xpAmount;
        claimableGAMI[msg.sender] += gamiAmount;
        
        emit XPToGAMIConverted(msg.sender, xpAmount, gamiAmount);
    }
    
    /**
     * @dev Claim $GAMI tokens (stub implementation for demo)
     * In a real implementation, this would transfer actual tokens
     */
    function claimGAMI() external nonReentrant {
        uint256 amount = claimableGAMI[msg.sender];
        require(amount > 0, "GamiXPBridge: no claimable GAMI");
        
        claimableGAMI[msg.sender] = 0;
        
        // TODO: In real implementation, transfer actual GAMI tokens here
        // For demo purposes, we just emit an event
        emit GAMIClaimed(msg.sender, amount);
    }
    
    /**
     * @dev Get user's current XP
     */
    function getUserXP(address user) external view returns (uint256) {
        return userXP[user];
    }
    
    /**
     * @dev Get user's claimable $GAMI amount
     */
    function getClaimableGAMI(address user) external view returns (uint256) {
        return claimableGAMI[user];
    }
    
    /**
     * @dev Calculate how much $GAMI can be obtained from XP amount
     */
    function calculateGAMIFromXP(uint256 xpAmount) external pure returns (uint256) {
        return xpAmount / XP_TO_GAMI_RATE;
    }
}