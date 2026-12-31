#!/bin/sh
# All tests, a few files at a time: compiled in one go they need more than six gigabytes. sh parts.sh
cd "$(dirname "$0")" || exit 1
for some in "Tide,Record,Fire" "Ideas,Surface" "Money,Stall" "Cheats,Open" "Books,Tap" "Rounds,Ferry,Life" "Review4,Audit" "Second"; do
	echo "== $some"
	node node_modules/@foundry-rs/forge/bin.mjs test --match-path "test/{$some}.t.sol" 2>&1 | grep -E "^\[|Suite result|Ran [0-9]+ test suites|Error|error|FAIL|-->|reverts" | grep -v "Warning"
done
