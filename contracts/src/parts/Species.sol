// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Species
/// @notice Which of the 151 species a creature is. All 10,000 are numbered on the way down: the creatures at the surface
/// come first, and the last sixteen numbers are the Travelers at the very bottom.
library Species {
    uint256 internal constant COUNT = 151;
    /// @dev The last number of each species, two bytes each. The published trait table has the same order.
    bytes private constant LAST =
        hex"00ad0158020002a5034803e80486052105ba065006e4077608050892091d09a60a2c0ab00b320bb20c300cac0d260d9e0e140e890efc0f6d0fdc104910b5111f118711ee125312b61318137813d71434149014ea1543159b15f11646169916eb173c178c17da1827187318be1907194f199619dc1a211a651aa81aea1b2b1b6b1baa1be81c251c611c9c1cd61d0f1d471d7e1db41de91e1e1e521e851eb71ee81f191f491f781fa61fd42001202d2059208420ae20d72100212821502177219d21c321e8220d223122542277229922bb22dc22fd231d233d235c237b239923b723d423f1240d24292444245f247a249424ae24c724e024f92511252925402557256e2584259a25b025c525da25ef26032617262b263e2651266426762688269a26ac26bd26ce26df26f027002710";

    /// @dev The species of a creature, from 0 at the surface to 150 at the bottom, and the numbers that it goes from and to.
    function at(uint256 id) internal pure returns (uint256 species, uint256 first, uint256 last) {
        bytes memory ends = LAST;
        uint256 high = COUNT - 1;
        while (species < high) {
            uint256 middle = (species + high) / 2;
            if (_end(ends, middle) < id) species = middle + 1;
            else high = middle;
        }
        first = species == 0 ? 1 : _end(ends, species - 1) + 1;
        last = _end(ends, species);
    }

    function _end(bytes memory ends, uint256 species) private pure returns (uint256 value) {
        assembly ("memory-safe") {
            value := shr(240, mload(add(add(ends, 32), mul(species, 2))))
        }
    }
}
