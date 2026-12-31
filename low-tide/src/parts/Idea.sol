// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// A coin that somebody would like to see. Nothing about an idea can change, a new one is another idea.
struct Idea {
    uint256 species; // whose coin it is, from 0 at the surface to 150 at the bottom. Each has one at most
    uint256 round; // on whose list its subject is, see Rounds
    address subject; // what it is for: a stock or something else to pair it with, or a collection that it buys
    address author; // whose idea it is
    string name;
    string symbol;
    string card; // what Hookit shows of it: picture, words, links
}
