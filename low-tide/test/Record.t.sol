// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Sea} from "./Sea.sol";

/// Writes down what the contracts answer to a few questions, so that everything that copies them can be held against it.
contract RecordTest is Sea {
    string private constant FILE = "record/rules.jsonl";

    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function burns() internal pure override returns (uint256) {
        return 30.2e18;
    }

    function test_writesDownTheRules() public {
        if (vm.exists(FILE)) vm.removeFile(FILE);
        rail.approveCollection(wired);
        _levels("first");
        prices.set(address(hkt), 0, 18); // nobody knows what the first lot is worth
        address made = up(carol, idea(9, address(stockA)));
        prices.set(address(hkt), 0.00793e18, 18);
        (,,,, bytes32 id) = kind(9);
        _write("burned", body.on(id), body.on(id) - body.kept(id));
        _levels("later");
        opened();
        trade(made, 1_000e18);
        body.gather(list(9));
        _split("stock", made, 1e18, stockA.balanceOf(address(tap)));
        _prices("top");
        _sell();
        stockA.mint(_pocket(), 5e18);
        body.gather(list(9));
        _prices("slow");
        _open();
        made = up(carol, idea(10, address(hkt)));
        opened();
        trade(made, 1_000e18);
        _split("coin", made, 1e18, 0);
        body.gather(list(10));
        _shares(10);
        made = up(carol, buyer(11, wired));
        opened();
        trade(made, 100e18);
        _split("nfts", made, 1e17, 0);
    }

    /// The level by the hour.
    function _levels(string memory when) private {
        uint256 from = vm.getBlockTimestamp();
        uint256[12] memory passed = [uint256(0), 5 hours, 24 hours, 60 hours, 71 hours, 72 hours, 167 hours, 168 hours, 250 hours, 336 hours, 720 hours, 9_000 hours];
        for (uint256 i; i < passed.length; ++i) {
            vm.warp(from + passed[i]);
            _write(string.concat("level ", when), passed[i], body.level(0));
        }
        vm.warp(from);
    }

    function _prices(string memory what) private {
        (,, uint40 since) = body.lots(9);
        uint256[7] memory passed = [uint256(0), 30 minutes, 7 hours, 12 hours, 24 hours, 35 hours, 36 hours];
        for (uint256 i; i < passed.length; ++i) {
            vm.warp(since + passed[i]);
            _write(string.concat("price ", what), passed[i], body.priceOf(9));
        }
        vm.warp(since);
    }

    function _sell() private {
        later(16 hours);
        uint256 price = body.priceOf(9);
        (uint120 amount,,) = body.lots(9);
        _write("sold", amount, price);
        hkt.mint(bob, price);
        vm.startPrank(bob);
        hkt.approve(address(body), price);
        body.buy(9, 0, price, bob, "");
        vm.stopPrank();
    }

    /// How much of theirs is open to those who made the coin.
    function _open() private {
        uint256 from = vm.getBlockTimestamp();
        (uint256 fed, uint256 had) = brought(9);
        uint256 up_ = upSince(9);
        for (uint256 day = 1; day <= 11; ++day) {
            vm.warp(up_ + day * 1 days);
            _write("open", day * 1 days, (body.dueTo(9, carol) + body.dueTo(9, artist)) * 1e18 / (fed + had));
        }
        vm.warp(from);
    }

    /// Who gets how many parts of eleven. A pocket gets what 1,000 dollars of trading bring.
    function _shares(uint256 species) private {
        (uint256 fed, uint256 had) = brought(species);
        uint256 inFire = hkt.balanceOf(address(fire));
        hkt.mint(_pocketOf(species), 11e18);
        body.gather(list(species));
        (uint256 fedNow, uint256 hadNow) = brought(species);
        _write("part backers", 1, fedNow - fed);
        _write("part author", 1, hadNow - had);
        _write("part siphon", 1, hkt.balanceOf(address(fire)) - inFire);
    }

    function _pocketOf(uint256 species) private view returns (address pocket) {
        (,, pocket,,) = kind(species);
    }

    /// Where everything of a thousand goes, in thousandths of what one is.
    function _split(string memory what, address made, uint256 one, uint256 quotrons) private {
        uint256[5] memory all = rail.elsewhere(made);
        string[5] memory names = ["hookit", "holders", "pool", "burned", "nfts"];
        for (uint256 i; i < all.length; ++i) _write(string.concat("split ", what, " ", names[i]), one, all[i]);
        _write(string.concat("split ", what, " quotrons"), one, quotrons);
    }

    function _pocket() private view returns (address pocket) {
        (,, pocket,,) = kind(9);
    }

    function _write(string memory what, uint256 with, uint256 answer) private {
        vm.writeLine(FILE, string.concat('{"what":"', what, '","with":"', vm.toString(with), '","answer":"', vm.toString(answer), '"}'));
    }
}
