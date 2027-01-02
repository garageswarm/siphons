// Packed by tools/pack.mjs. The files that this is made of are easier to read: github.com/garageswarm/siphons
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// js/config.js
var MAKER = "0x6a6536a9A883fC0f575fD0eE88957130F004DCD5";
var SYMBOL = "SIPHON";
var COIN = { token: "0xECFEF29306BFC7b8d4cE714A289a54f251e06338", id: 111, creatures: "0x14ecc39161A4AC8B33c32952E37629CeE2B8eE19" };
var OPENS = "";

// js/lib/dom.js
var $ = (selector, root = document) => root.querySelector(selector);
var $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === void 0 || value === null || value === false) continue;
    if (key.startsWith("on")) listen(node, key.slice(2), value);
    else if (key === "style") node.style.cssText = value;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  node.append(...present(children));
  return node;
}
var deeds = /* @__PURE__ */ new WeakMap();
function listen(node, type, does) {
  deeds.set(node, { ...deeds.get(node), [type]: does });
  node.addEventListener(type, (event) => deeds.get(node)[type](event));
}
var present = (children) => children.flat(Infinity).filter((child) => child !== null && child !== void 0 && child !== false);
var fill = (node, ...children) => {
  node.replaceChildren(...present(children));
  return node;
};
function refresh(node, ...children) {
  patch(node, fill(node.cloneNode(false), ...children));
  return node;
}
var words = (node) => node.textContent.replace(/[\d.,]+/g, "");
var keeps = (here, child) => child.nodeType === Node.ELEMENT_NODE && (child.childElementCount > 0 || words(here) === words(child)) && here.cloneNode(false).isEqualNode(child.cloneNode(false));
function patch(old, next) {
  const from = [...old.childNodes], to = [...next.childNodes];
  if (from.length !== to.length) {
    old.replaceChildren(...to);
    return;
  }
  to.forEach((child, i) => {
    const here = from[i];
    if (here.isEqualNode(child)) takeOver(here, child);
    else if (keeps(here, child)) {
      takeOver(here, child, false);
      patch(here, child);
    } else here.replaceWith(child);
  });
}
function takeOver(here, child, deep = true) {
  if (deeds.has(child)) deeds.set(here, deeds.get(child));
  if (deep) child.childNodes.forEach((one, i) => takeOver(here.childNodes[i], one));
}
var arrange = (first, nodes) => {
  nodes.reduce((last, node) => {
    if (last.nextSibling !== node) last.after(node);
    return node;
  }, first);
};
var num = (n) => n.toLocaleString("en-US");
var plural = (n, word2) => n + " " + word2 + (n === 1 ? "" : "s");
var calm = matchMedia("(prefers-reduced-motion: reduce)");

// js/ink/abi.js
var SELECTORS = {
  // the coin
  "metadataURI()": "0x03ee438c",
  "symbol()": "0x95d89b41",
  "totalSupply()": "0x18160ddd",
  "balanceOf(address)": "0x70a08231",
  "allowance(address,address)": "0xdd62ed3e",
  "approve(address,uint256)": "0x095ea7b3",
  // the creatures
  "name()": "0x06fdde03",
  "owner()": "0x8da5cb5b",
  "HKT()": "0x43f48789",
  "FACTORY()": "0x2dd31000",
  "FEES()": "0x8b7b23ee",
  "HOLDERS()": "0x4ef5e645",
  "ENTROPY()": "0x692be93b",
  "PROVIDER()": "0x00d34411",
  "CREATURES()": "0xe7fb3eb4",
  "LOOKS()": "0xe822574c",
  "LIST()": "0xc8294cc1",
  "coin()": "0x11df9995",
  "TILL()": "0x9eb3284a",
  "BOOTH()": "0xc44bfaa0",
  "tokenURI(uint256)": "0xc87b56dd",
  "held()": "0xa285aed7",
  "latest()": "0x52bfe789",
  "pots()": "0xa654cfab",
  "toll()": "0x285aaa20",
  "fee(uint256)": "0x39b37ab0",
  "creaturesOf(address)": "0x87c781e5",
  "changeOf(address)": "0xd450a8f9",
  "risingOf(address)": "0x27e2a757",
  "ownersOf(uint256,uint256)": "0xfbdc8dc0",
  "dives(uint64)": "0xb5bb9b94",
  "royaltyInfo(uint256,uint256)": "0x2a55205a",
  "getTransferValidator()": "0x098144d4",
  "transferFrom(address,address,uint256)": "0x23b872dd",
  "setApprovalForAll(address,bool)": "0xa22cb465",
  "open(address)": "0xb95460f8",
  "dive(uint256,uint256,address)": "0x08eeaebe",
  "reroll(uint256[],uint256)": "0xb1de28bd",
  "restyle(uint256)": "0x592f49a1",
  "surface(uint256[],uint256,address,bytes)": "0xdb84af53",
  "claim(address)": "0x1e83409a",
  "giveUp(uint64)": "0x2d7c7add",
  "setTransferValidator(address)": "0xa9fc664e",
  // the looks
  "seed()": "0x7d94792a",
  "DRAW()": "0x619d36ef",
  "pieces(uint256)": "0x8f64be30",
  "code()": "0x24c12bf6",
  "page(uint256)": "0xb94bac33",
  // the till
  "buy(address,bool,uint256,uint256,uint256,uint256)": "0xe920a432",
  // Hookit’s Fee Forward
  "state(address)": "0x31e658a5",
  // Hookit’s factory, hook, payouts and prices
  "launchCount()": "0x27cca59f",
  "launches(uint256)": "0x7b443a76",
  "launchMarkets(uint256,uint256)": "0x1b199ead",
  "mcapQuoteFor(address)": "0xc4198e06",
  "launchFee()": "0xcf3cf573",
  "launchFdvUsdX18()": "0xcda9d024",
  "launch((string,string,string,uint256,(address,uint16)[],int24,uint32,bytes,uint256,uint256))": "0x599f8f26",
  "configs(bytes32)": "0xce8f6078",
  "withdrawableOf(address,address,address)": "0x3a6e44ad",
  "streamOf(address,address)": "0x4ff13a61",
  "withdraw(address,address,address)": "0xff7885e8",
  "quoteUsdX18(address)": "0x90aef160",
  "quotes(address)": "0x5311312f",
  "isQuoteAllowed(address)": "0xf715ee10",
  // Hookit’s router
  "quoteExactIn(address,address,uint256,(address,uint256,uint8,uint160)[],address,uint256)": "0xc282f895",
  "swapExactIn(address,address,uint256,uint256,(address,uint256,uint8,uint160)[],address,address,uint256)": "0xe2c537fd",
  // Pyth’s random numbers
  "getFeeV2(address,uint32)": "0x7ab2ac36",
  "revealWithCallback(address,uint64,bytes32,bytes32)": "0x3d30bc0e",
  "_entropyCallback(uint64,address,bytes32)": "0x52a5f1f8",
  // Uniswap’s reader and Multicall3
  "getSlot0(bytes32)": "0xc815641c",
  "getLiquidity(bytes32)": "0xfa6793d5",
  "aggregate3((address,bool,bytes)[])": "0x82ad56cb",
  "aggregate3Value((address,bool,uint256,bytes)[])": "0x174dea71",
  "getCurrentBlockTimestamp()": "0x0f28c97d",
  "getBlockNumber()": "0x42cbb15c",
  "getEthBalance(address)": "0x4d2301cc"
};
var REFUSALS = {
  // Hookit
  "MaxTxExceeded()": "0x4db0008c",
  "SandwichBlocked()": "0xaf3ae003",
  "PartialFill()": "0xd964f528",
  "InsufficientOutput(uint256,uint256)": "0x2c19b8b8",
  "Expired()": "0x203d82d8",
  "ZeroAmount()": "0x1f2a2005",
  "TransferFailed()": "0x90b8ec18",
  "InsufficientBalance()": "0xf4d678b8",
  "InsufficientAllowance()": "0x13be252b",
  "StaleQuotePrice(address,uint64)": "0x1dc424d8",
  "QuoteIsPaused(address)": "0x469f7355",
  "LaunchesArePaused()": "0x3a1455a0",
  "QuoteNotAllowed(address)": "0x49018d50",
  "WrongMsgValue(uint256,uint256)": "0xdfd87a73",
  // our own
  "NotEnough()": "0xd0b32bf4",
  "NotYours()": "0x4a636d30",
  "InTheWater()": "0x0379942e",
  "Nobody()": "0x5ea96889",
  "NoOtherOne()": "0xd19618e5",
  "FeeTooLow(uint256)": "0x53e5def3",
  "WrongCoin()": "0x728e4137",
  "AlreadyOpen()": "0x965f8d94",
  "Busy()": "0x3ef33375",
  "StillTime()": "0xf676fae5",
  "NotYourDive()": "0xc5e6e16a",
  "NotEnoughGas()": "0xdd629f86",
  "NotAnOption()": "0xc0061763",
  "NotDealt()": "0xba5bdd4e",
  "NoCode()": "0xf046a714",
  // Pyth
  "LastRevealedTooOld()": "0xb28d9c76"
};
var EVENTS = {
  // our own
  "Dived(address,uint64,uint256)": "0x29c86e3d21994ca20a0afd07042947b5878f7741724c3f0c5828939d3186efc8",
  "Restyled(address,uint64,uint256)": "0xfb26efde1158f88ebe2badfa64451f1f3db211a4acfbeafb42653f62b50c8719",
  "Paid(address,uint256)": "0x737c69225d647e5994eab1a6c301bf6d9232beb2759ae1e27a8966b4732bc489",
  // Hookit’s payouts
  "Paid(address,address,address,uint256)": "0xc88f1e4cad1514f16b46aeaa6ef6fa1a891a616cc15abcf169d384ee028f19ff"
};
var word = (value) => BigInt(value).toString(16).padStart(64, "0");
var padded = (hex2) => hex2.padEnd(Math.ceil(hex2.length / 64) * 64, "0");
var bytes = (hex2) => ({ tail: word((hex2.length - 2) / 2) + padded(hex2.slice(2)) });
var table = (rows) => ({ tail: word(rows.length) + rows.flat().map(word).join("") });
function tuples(rows) {
  const each = rows.map(encode);
  let offsets = "", at = each.length * 32;
  for (const one of each) {
    offsets += word(at);
    at += one.length / 2;
  }
  return { tail: word(each.length) + offsets + each.join("") };
}
function encode(parts2) {
  let head = "", tail = "";
  for (const value of parts2) {
    if (value?.tail === void 0) {
      head += word(value);
      continue;
    }
    head += word(parts2.length * 32 + tail.length / 2);
    tail += value.tail;
  }
  return head + tail;
}
var call = (signature, ...values) => SELECTORS[signature] + encode(values);
var together = (calls) => call("aggregate3((address,bool,bytes)[])", tuples(calls.map(({ to, data }) => [to, 1, bytes(data)])));
var hexAt = (hex2, byte, length) => hex2.slice(2 + byte * 2, 2 + (byte + length) * 2);
var numberAt = (hex2, n = 0) => BigInt("0x" + (hexAt(hex2, n * 32, 32) || "0"));
var amountAt = (hex2, n = 0) => Number(numberAt(hex2, n) / 10n ** 9n) / 1e9;
var wordAt = (hex2, n = 0) => "0x" + hexAt(hex2, n * 32, 32);
var addressAt = (hex2, n = 0) => "0x" + hexAt(hex2, n * 32 + 12, 20);
function numbersAt(hex2, n = 0) {
  const start = Number(numberAt(hex2, n)) / 32, count = Number(numberAt(hex2, start));
  return Array.from({ length: count }, (_, i) => numberAt(hex2, start + 1 + i));
}
function textAt(hex2, n = 0) {
  const start = Number(numberAt(hex2, n)), length = Number(numberAt(hex2, start / 32));
  const octets = hexAt(hex2, start + 32, length).match(/../g) || [];
  return new TextDecoder().decode(new Uint8Array(octets.map((octet) => parseInt(octet, 16))));
}
function apart(hex2) {
  const count = Number(numberAt(hex2, 1));
  return Array.from({ length: count }, (_, i) => {
    const at = 64 + Number(numberAt(hex2, 2 + i)), worked = BigInt("0x" + hexAt(hex2, at, 32)) === 1n;
    const from = at + Number(BigInt("0x" + hexAt(hex2, at + 32, 32))), length = Number(BigInt("0x" + hexAt(hex2, from, 32)));
    return worked ? "0x" + hexAt(hex2, from + 32, length) : null;
  });
}
function refusal(hex2 = "") {
  const [signature = ""] = Object.entries(REFUSALS).find(([, selector]) => hex2.includes(selector.slice(2))) || [];
  return signature.split("(")[0];
}

// js/lib/solve.js
var NEAR = 1.15;
async function solve(ask2, goal, guess, wide) {
  const points = [];
  for (let i = 0; i < 8; i++) {
    const tries = [guess / wide, guess, guess * wide], said = await ask2(tries);
    said.forEach((out, k2) => {
      if (out !== null) points.push([tries[k2], out]);
    });
    if (!points.length) {
      guess /= 16;
      continue;
    }
    points.sort((a3, b2) => a3[1] - b2[1]);
    const above = points.findIndex(([, out]) => out >= goal), k = above < 0 ? points.length - 1 : Math.max(above, 1), a2 = points[k - 1], b = points[k];
    if (!a2 || !b || a2[1] === b[1]) {
      guess = (a2 || b)[0] * goal / (a2 || b)[1];
      wide = 1.03;
      continue;
    }
    guess = a2[0] + (goal - a2[1]) * (b[0] - a2[0]) / (b[1] - a2[1]);
    const beyond = Math.max(a2[1] / goal, goal / b[1], 1);
    if (b[0] <= a2[0] * NEAR && beyond < 1 + (NEAR - 1) / 3) return guess;
    wide = beyond < NEAR ? 1.03 : wide;
  }
  return points.length ? guess : null;
}

// art/dex.js
var ZONES = [["Sunlight", 0], ["Twilight", 200], ["Midnight", 1e3], ["Abyss", 4e3], ["Trench", 6e3]];
var DEX = [
  ["Sea Skater", 0, "Slate", "The only insect that lives out on the ocean. It walks on it."],
  ["Wind Sailor", 0, "Deep", "Has a sail and no rudder. Goes where the wind goes."],
  ["Man o' War", 0, "Bloom", "Not one animal. A whole colony that agreed on a direction."],
  ["Blue Dragon", 0, "Lagoon", "Eats the Man o' War and keeps the sting for itself."],
  ["Flying Fish", 1, "Deep", "Leaves the water when it has to and glides for up to 45 seconds."],
  ["Mudskipper", 1, "Kelp", "A fish that would rather walk."],
  ["Fiddler Crab", 1, "Coral", "One claw for eating, one for showing off."],
  ["Barnacle", 2, "Slate", "Glues its head to a rock and eats with its feet, for life."],
  ["Cassiopea", 3, "Kelp", "Lies on its back all day so that the algae in it get some sun."],
  ["Manatee", 5, "Slate", "Its closest relative on land is the elephant."],
  ["Clownfish", 6, "Coral", "They are all born male. The boss of the group turns female."],
  ["Anemone", 7, "Bloom", "Looks like a flower. Stings like a jelly."],
  ["Hermit Crab", 8, "Coral", "They line up by size to swap shells."],
  ["Starfish", 9, "Coral", "No brain, no blood, and it can grow a lost arm back."],
  ["Seahorse", 10, "Gold", "The fathers carry the babies."],
  ["Horseshoe Crab", 11, "Gold", "Older than the dinosaurs, and its blood is blue."],
  ["Conch", 12, "Coral", "Gets around in small leaps, house and all."],
  ["Pufferfish", 13, "Gold", "Drinks until nobody can swallow it."],
  ["Crab", 14, "Crimson", "Sideways is forward."],
  ["Sand Dollar", 15, "Pearl", "Alive it wears velvet. The white ones on the beach are only the bones."],
  ["Blue Ring", 16, "Gold", "As small as a golf ball, with enough venom for 26 people."],
  ["Mimic Octopus", 17, "Crimson", "Can be a lionfish, a flounder or a sea snake, whatever helps."],
  ["Giant Clam", 18, "Lagoon", "Settles down once and then stays for a hundred years."],
  ["Urchin", 19, "Ink", "Has no eyes and sees with its feet."],
  ["Sea Bunny", 20, "Pearl", "A slug. The ears are for smelling."],
  ["Pompom Crab", 21, "Coral", "Holds an anemone in each claw and boxes with them."],
  ["Brain Coral", 22, "Kelp", "Lives for up to 900 years and thinks nothing of it."],
  ["Angelfish", 23, "Lagoon", "Stays with one partner, usually for good."],
  ["Cowfish", 24, "Gold", "Swims like a box, because it is one."],
  ["Butterflyfish", 25, "Gold", "The big eye is fake. Attackers aim for the wrong end."],
  ["Moorish Idol", 26, "Slate", "Said to bring luck to whoever leaves it alone."],
  ["Leafy Dragon", 27, "Kelp", "Swims so slowly that it passes for weed."],
  ["Sea Krait", 28, "Slate", "Goes to sea for dinner and comes ashore to digest."],
  ["Eagle Ray", 29, "Deep", "Jumps out of the water. Nobody is sure why."],
  ["Lionfish", 30, "Crimson", "Every one of those spines is venomous. It is in no hurry."],
  ["Bobtail Squid", 31, "Coral", "Glows from below so that it throws no shadow."],
  ["Cleaner Shrimp", 32, "Crimson", "Runs a cleaning station. The fish wait in line."],
  ["Sea Turtle", 33, "Kelp", "Finds the beach where it hatched, decades later."],
  ["Mantis Shrimp", 34, "Kelp", "Throws a punch that takes off like a bullet."],
  ["Garden Eels", 36, "Slate", "They hardly ever leave their hole. All of them."],
  ["Flower Hat", 37, "Bloom", "Pinstripes on top, trouble underneath."],
  ["Frogfish", 38, "Coral", "Walks on its fins and fishes with its forehead."],
  ["Sea Otter", 40, "Slate", "Keeps its favorite stone in a pocket under the arm."],
  ["Ribbon Eel", 42, "Deep", "First black, then blue, then yellow."],
  ["Moray", 45, "Gold", "Has a second pair of jaws in its throat."],
  ["Oyster", 47, "Abyss", "Turns whatever bothers it into a pearl."],
  ["Spanish Dancer", 50, "Crimson", "A slug that dances when it wants to leave."],
  ["Box Jelly", 52, "Lagoon", "Twenty four eyes and no brain."],
  ["Moon Jelly", 55, "Pearl", "Its kind is older than fish, trees and bones."],
  ["Octo", 60, "Ink", "Three hearts, eight arms, and it has seen you."],
  ["Flounder", 64, "Coral", "One of its eyes moved over when it was young."],
  ["Lobster", 68, "Crimson", "Tastes with its feet."],
  ["Cuttle", 72, "Kelp", "Colorblind, and better at colors than anyone."],
  ["Jelly", 76, "Bloom", "Ninety five percent water, five percent bad news."],
  ["Stingray", 80, "Slate", "Sleeps under a thin blanket of sand."],
  ["Lion's Mane", 84, "Crimson", "The longest one ever measured was longer than a blue whale."],
  ["Fried Egg Jelly", 88, "Gold", "Small fish hide in there. It does not mind."],
  ["Sailfish", 95, "Deep", "Folds the sail away when it means it."],
  ["Walrus", 98, "Coral", "Pulls itself up onto the ice with its teeth."],
  ["Sun Star", 104, "Gold", "A starfish that eats starfish."],
  ["Sunfish", 110, "Slate", "Heavier than a car, and it looks unfinished."],
  ["Sawfish", 122, "Slate", "Feels a heartbeat in the sand with its saw."],
  ["Dolphin", 130, "Deep", "Sleeps with one half of its brain at a time."],
  ["Whale Shark", 140, "Deep", "The biggest fish there is. Eats the smallest things there are."],
  ["Comb Jelly", 150, "Pearl", "Rows with eight combs. That is where the rainbow comes from."],
  ["Great White", 158, "Slate", "Its family is older than trees."],
  ["Megamouth", 166, "Abyss", "Nobody knew it existed until 1976."],
  ["Argonaut", 171, "Pearl", "Only she has the shell, and she made it herself."],
  ["Blanket Octopus", 176, "Bloom", "She is two meters long. He is the size of a walnut."],
  ["Hammerhead", 183, "Slate", "An eye at each end. It does not miss much."],
  ["Orca", 192, "Slate", "Every family speaks its own dialect."],
  ["Sea Butterfly", 210, "Pearl", "A snail that grew wings."],
  ["Nessie", 227, "Kelp", "As deep as Loch Ness gets. Just saying."],
  ["Salps", 240, "Lagoon", "A chain of clones that swims as one."],
  ["Coelacanth", 260, "Deep", "Extinct for 66 million years, until one turned up in 1938."],
  ["Spider Crab", 300, "Coral", "More than three meters from claw to claw."],
  ["Squid", 320, "Crimson", "Leaves the room in a cloud of ink."],
  ["Sea Angel", 350, "Coral", "Looks like one. Eats sea butterflies."],
  ["Firefly Squid", 365, "Deep", "Lights up whole bays in Japan every spring."],
  ["Nautilus", 400, "Coral", "Has not changed its mind in 500 million years."],
  ["Sea Pen", 410, "Bloom", "A colony that writes nothing down."],
  ["Flapjack Octopus", 420, "Coral", "Can make itself as flat as its name."],
  ["Lumpsucker", 440, "Kelp", "A bad swimmer. That is what the suction cup is for."],
  ["Monkfish", 460, "Abyss", "Mostly mouth."],
  ["Basket Star", 480, "Coral", "Unfolds at night and is gone by morning."],
  ["Thresher Shark", 500, "Deep", "Hunts with its tail, like a whip."],
  ["Whale", 506, "Deep", "The deepest dive anyone has measured on a blue whale."],
  ["Penguin", 564, "Slate", "An emperor went down here once, on one breath."],
  ["Venus Basket", 580, "Pearl", "Two shrimps move in when they are small and never get out again."],
  ["Hatchetfish", 620, "Slate", "Its belly glows as bright as the water above, so nobody sees it."],
  ["Glass Squid", 640, "Pearl", "You can see through all of it, except for dinner."],
  ["Barreleye", 660, "Kelp", "Its forehead is a window. The eyes are behind it."],
  ["Strawberry Squid", 690, "Crimson", "A big eye for looking up and a small one for looking down."],
  ["Siphonophore", 705, "Bloom", "Longer than any whale, and made of thousands."],
  ["Vampire Squid", 720, "Crimson", "Drinks no blood at all. Lives on crumbs from above."],
  ["Seal", 741, "Slate", "Comes this far down for lunch and goes back up for air."],
  ["Pram Bug", 760, "Lagoon", "Hollows out a salp and rides around in it."],
  ["Helmet Jelly", 780, "Crimson", "Turns red so that nobody sees it. Red is black down here."],
  ["Oarfish", 800, "Slate", "Most sea serpents were probably this one."],
  ["Isopod", 820, "Pearl", "One of them went five years without a meal."],
  ["Ghost Shark", 840, "Abyss", "Split off from the sharks 400 million years ago."],
  ["Beluga", 872, "Pearl", "Sailors heard it sing through the hull."],
  ["Tunicate", 890, "Lagoon", "Waits with its mouth open. Then it closes it."],
  ["Blobfish", 910, "Bloom", "Looks perfectly fine down here. Nobody asked before pulling it up."],
  ["Sea Devil", 930, "Ink", "The light is hers. He is a tiny lump on her side."],
  ["Deepstaria", 950, "Ink", "A living bag. Whatever swims in stays in."],
  ["Goblin Shark", 970, "Bloom", "Its jaws jump out of its face."],
  ["Frilled Shark", 990, "Abyss", "Three hundred teeth in twenty five rows."],
  ["Cookiecutter", 1e3, "Kelp", "Bites perfect circles out of whales. And out of submarines."],
  ["Phantom Jelly", 1100, "Crimson", "Seen little more than a hundred times since 1899."],
  ["Firework Jelly", 1225, "Bloom", "Only bright when somebody shines a light at it."],
  ["Angler", 1400, "Abyss", "Brings its own lamp."],
  ["Viperfish", 1500, "Deep", "Its teeth do not fit into its mouth."],
  ["Narwhal", 1773, "Pearl", "The horn is a tooth."],
  ["Gulper Eel", 1850, "Ink", "A mouth with something small attached to it."],
  ["Fangtooth", 2e3, "Slate", "For its size nothing in the sea has bigger teeth."],
  ["Colossal Squid", 2200, "Crimson", "Eyes as big as dinner plates."],
  ["Yeti Crab", 2228, "Pearl", "Grows its food on its own hairy arms."],
  ["Sperm Whale", 2250, "Slate", "The biggest brain on Earth comes down here to eat squid."],
  ["Elephant Seal", 2388, "Coral", "Can hold its breath for two hours."],
  ["Tube Worm", 2500, "Pearl", "No mouth and no stomach. Bacteria do the cooking."],
  ["Ping Pong Sponge", 2650, "Lagoon", "A sponge that eats meat."],
  ["Black Swallower", 2745, "Slate", "Eats fish ten times as heavy as itself."],
  ["Iron Snail", 2780, "Gold", "The only animal that makes its armor out of iron."],
  ["Atolla", 2900, "Crimson", "When something bites it, it lights up and calls something bigger."],
  ["Sea Spider", 3e3, "Gold", "Breathes through its legs."],
  ["Harp Sponge", 3400, "Pearl", "Plays for whoever drifts past, then eats them."],
  ["Headless Chicken", 3600, "Bloom", "A sea cucumber that decided to fly."],
  ["Brittle Star", 3800, "Coral", "Leaves an arm behind rather than an argument."],
  ["Casper", 4290, "Pearl", "Turned up in front of a camera off Hawaii in 2016."],
  ["Tripod Fish", 4720, "Slate", "Stands on its fins and waits for dinner to drift by."],
  ["Gummy Squirrel", 5100, "Gold", "The tail might be a sail. It has not said."],
  ["Ammonite", 5200, "Gold", "Gone for 66 million years. They said that about the coelacanth too."],
  ["Trilobite", 5300, "Abyss", "Ran this planet for 270 million years. Officially extinct."],
  ["Sea Pig", 5400, "Bloom", "They walk in herds, all facing the same way."],
  ["Anomalocaris", 5600, "Coral", "The first big hunter there ever was."],
  ["Sea Lily", 5800, "Bloom", "Looks like a flower. Crawls away when it has had enough."],
  ["Bigfin Squid", 6212, "Ink", "Arms like stilts, elbows and all. This deep, once."],
  ["Umibozu", 6666, "Slate", "Rises on calm nights and asks for a barrel. Give it one without a bottom."],
  ["Dumbo Octopus", 6957, "Coral", "No octopus has ever been seen deeper."],
  ["Phantom Ray", 7300, "Ink", "Casts a shadow where there is no light."],
  ["Ghost Whale", 7777, "Pearl", "Only bones, and still swimming."],
  ["Megalodon", 8100, "Slate", "Everybody agrees that it is gone. Down here nobody was asked."],
  ["Snailfish", 8336, "Bloom", "The deepest fish ever filmed. It looked happy."],
  ["Kraken", 8700, "Crimson", "Ships are how it finds out about people."],
  ["Amphipod", 8931, "Pearl", "A shrimp as long as your forearm, where nothing that size should be."],
  ["Hippocamp", 9200, "Lagoon", "Front half horse, back half none of your business."],
  ["Charybdis", 9600, "Kelp", "Drinks the sea three times a day and gives it back."],
  ["Siren", 1e4, "Bloom", "You would have to hear it. You would not come back to tell."],
  ["Leviathan", 10500, "Deep", "The bottom is not the bottom. It is asleep."],
  ["Traveler", 10935, "Void Glass", "The only one that is not from here. It went all the way down to look."]
];
var SIZE = 1e4;
var RAREST = 16;
var COUNTS = (() => {
  const n = DEX.length, sum = (ratio) => RAREST * (1 - ratio ** -n) / (1 - 1 / ratio);
  let low = 0.9, high = 0.99999;
  for (let i = 0; i < 80; i++) {
    const middle = (low + high) / 2;
    if (sum(middle) > SIZE) low = middle;
    else high = middle;
  }
  const exact = Array.from({ length: n }, (_, i) => RAREST / low ** (n - 1 - i)), counts = exact.map(Math.floor);
  const lost = exact.map((x, i) => [x - counts[i], i]).sort((a2, b) => b[0] - a2[0] || a2[1] - b[1]).map(([, i]) => i);
  for (let i = 0, left = SIZE - counts.reduce((a2, b) => a2 + b); i < left; i++) counts[lost[i]]++;
  return counts.sort((a2, b) => b - a2);
})();

// js/model/species.js
var SPECIES = DEX.map(([name, depth, home2, line], i) => {
  const before = COUNTS.slice(0, i).reduce((sum, count) => sum + count, 0);
  return { i, name, depth, home: home2, line, count: COUNTS[i], from: before + 1, to: before + COUNTS[i], number: String(i + 1).padStart(3, "0"), zone: ZONES.findLastIndex(([, from]) => depth >= from) };
});
var KINDS = SPECIES.length;
var ALL = SPECIES.map(({ i }) => i);
var OF = new Uint8Array(SIZE + 1);
for (const { i, from, to } of SPECIES) OF.fill(i, from, to + 1);
var speciesOf = (number) => OF[number];
var WATERS = ZONES.map(([name, from], zone) => {
  const here = SPECIES.filter((species) => species.zone === zone);
  return { name, from, to: ZONES[zone + 1]?.[1] ?? SPECIES.at(-1).depth, species: here, creatures: here.reduce((sum, { count }) => sum + count, 0) };
});
var a = (name) => (/^[AEIOU]/.test(name) ? "an " : "a ") + name;

// js/ink/network.js
var CHAIN = {
  chainId: "0xdef1",
  // 57073
  chainName: "Ink",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc-gel.inkonchain.com", "https://rpc-qnd.inkonchain.com", "https://ink-rpc.publicnode.com", "https://ink.drpc.org", "https://57073.rpc.thirdweb.com", "https://rpc-ten.inkonchain.com", "https://ink.gateway.tenderly.co"],
  blockExplorerUrls: ["https://explorer.inkonchain.com"]
};
var NOBODY = "0x" + "0".repeat(40);
var MULTICALL = "0xcA11bde05977b3631167028862bE2a173976CA11";
var STATE_VIEW = "0x76Fd297e2D437cd7f76d50F01AfE6160f86e9990";
var LOOKS_AT = "0xc2873918496fd3b53be42538e2a91d809ba4075a";
var HKT = "0xcf010BA185Fd6ee6027b141e2C32614D673f8258";
var HOOKIT = {
  factory: "0xa770FDc230ac498563279D00d0519Ece7b04f109",
  // launches them and remembers who did
  countIn: "0x" + "6".padStart(64, "0"),
  // where the factory keeps the number of its launches, which goes into the address of the next coin
  hook: "0xE6486Ee5C2004D070443b29B5Cf4672133523FFf",
  // takes the fee of every trade and splits it
  vault: "0xa340403173Fd30b204F1AE6f649A626a09830C0c",
  // pays the holders
  router: "0x163e77A0Ac77dC88c918527038feac6E8AEB80E8",
  // buys and sells
  prices: "0x052c01adf0ac3d34De0b903CC63585a839eCa000",
  // what a coin's starting value is worked out with
  drops: "0xf4574ef795A758E74B1e3815F2E5158945BFCd7F"
  // pays everybody who holds HKT, some of them in every trade
};
var FEE_FORWARD = "0xf192e89e5aB791DA047c72007c76bB56D4766EeF";
var PYTH = { contract: "0xD458261E832415CFd3BAE5E416FdF3230ce6F134", drawer: "0x52DeaA1c84233F7bb8C8A45baeDE41091c616506", numbers: "https://fortuna.dourolabs.app/v1/chains/kraken-ink/revelations/" };
var CODE = "https://github.com/garageswarm/siphons";
var BRIDGE_HELP = "https://support.kraken.com/articles/bridge-coins-on-ink";
var transactionUrl = (hash) => CHAIN.blockExplorerUrls[0] + "/tx/" + hash;
var addressUrl = (address2) => CHAIN.blockExplorerUrls[0] + "/address/" + address2;
var itemUrl = (creatures, number) => "https://opensea.io/item/ink/" + creatures + "/" + number;
var collectionUrl = (creatures) => "https://opensea.io/assets/ink/" + creatures;
var coinUrl = (token) => "https://www.hookit.fun/token/" + token.toLowerCase();

// js/ink/coin.js
var MONEY = { ETH: { address: NOBODY, hops: [[NOBODY, 1, 0, 0]] }, HKT: { address: HKT, hops: [] } };
var PATIENCE = 1200;
var RECENT = 30;
var SIGNING = 10;
var SLOWLY = 30;
var CALM = 0.02;
var YOUNG = 0.15;
var RUSH = 0.4;
var LOOSE = 3;
var LAUNCHES = 50;
var ask = (to, signature, ...values) => ({ to, data: call(signature, ...values) });
var wei = (coins2) => typeof coins2 === "bigint" ? coins2 : BigInt(Math.round(coins2 * 1e9)) * 10n ** 9n;
var same = (a2, b) => a2.toLowerCase() === b.toLowerCase();
var slice = (value, from, length) => Number(value >> BigInt(from) & (1n << BigInt(length)) - 1n);
var toAddress = (number) => "0x" + number.toString(16).padStart(40, "0");
async function findCoin(rpc, maker, symbol) {
  const count = Number(numberAt(await rpc.call(ask(HOOKIT.factory, "launchCount()"))));
  for (let first = 1; first <= count; first += LAUNCHES) {
    const all = await rpc.read(Array.from({ length: Math.min(LAUNCHES, count - first + 1) }, (_, i) => ask(HOOKIT.factory, "launches(uint256)", first + i)));
    const his = all.map((launch, i) => ({ token: addressAt(launch), maker: addressAt(launch, 1), id: first + i })).filter((launch) => same(launch.maker, maker));
    if (!his.length) continue;
    const said = await rpc.read(his.flatMap(({ token }) => [ask(token, "symbol()"), ask(token, "totalSupply()"), ask(FEE_FORWARD, "state(address)", token)]));
    const found2 = his.map((launch, i) => ({ ...launch, called: textAt(said[i * 3]), coins: amountAt(said[i * 3 + 1]), to: said[i * 3 + 2] && numbersAt(said[i * 3 + 2], 7) })).filter(({ called: called2, coins: coins2, to }) => called2 === symbol && coins2 <= SIZE && to?.length === 1);
    const owners = await rpc.read(found2.map(({ to }) => ask(toAddress(to[0]), "owner()")));
    const at = found2.findIndex((_, i) => owners[i] && same(addressAt(owners[i]), maker));
    if (at >= 0) return { token: found2[at].token, id: found2[at].id, creatures: toAddress(found2[at].to[0]) };
  }
  return null;
}
async function createCoin({ rpc, token, id }) {
  const [launch, market] = await rpc.read([ask(HOOKIT.factory, "launches(uint256)", id), ask(HOOKIT.factory, "launchMarkets(uint256,uint256)", id, 0)]);
  const launchedAt = Number(numberAt(launch, 8)), pool = wordAt(market, 2), seed = numberAt(market, 5);
  const rules = numberAt((await rpc.read([ask(HOOKIT.hook, "configs(bytes32)", pool)]))[0]);
  const fee = (100 + slice(rules, 7, 16)) / 100, extra2 = { fee: slice(rules, 95, 16) / 100, seconds: slice(rules, 23, 16) }, mostPerTrade = slice(rules, 39, 16) / 1e4;
  const coinFirst = BigInt(token) < BigInt(HKT), root = (tick) => 1.0001 ** (Number(BigInt.asIntN(24, tick)) / 2), ends = [root(numberAt(market, 3)), root(numberAt(market, 4))];
  const [start, end] = coinFirst ? ends : ends.reverse();
  let clock2 = 0, clockAt = 0;
  let last = null, recent = [];
  const off = {};
  const now = () => clock2 + (performance.now() - clockAt) / 1e3;
  const own = [HOOKIT.factory, id, 0, 0], deadline = () => Math.floor(now()) + PATIENCE;
  function opening() {
    const left = Math.max(extra2.seconds - (now() - launchedAt), 0);
    return { fee: fee + extra2.fee * left / (extra2.seconds || 1), left };
  }
  function slack() {
    const [[then, before], [at, after]] = [recent[0] || [0, 1], recent.at(-1) || [0, 1]], pace = Math.abs(after / before - 1) / Math.max(at - then, 1);
    return Math.min(Math.max(opening().left ? YOUNG : CALM, 1.5 * pace * SIGNING), RUSH);
  }
  function limit(supply = last.supply) {
    const { fee: now2, left } = opening(), then = fee + extra2.fee * Math.max(left - SLOWLY, 0) / (extra2.seconds || 1);
    return supply * mostPerTrade * 0.9995 * (100 - now2) / (100 - then);
  }
  async function read() {
    const [time, coins2, stream2, slot, liquidity, hktDollars, etherDollars] = await rpc.read([
      ask(MULTICALL, "getCurrentBlockTimestamp()"),
      ask(token, "totalSupply()"),
      ask(HOOKIT.vault, "streamOf(address,address)", token, HKT),
      ask(STATE_VIEW, "getSlot0(bytes32)", pool),
      ask(STATE_VIEW, "getLiquidity(bytes32)", pool),
      ask(HOOKIT.prices, "quoteUsdX18(address)", HKT),
      ask(HOOKIT.prices, "quoteUsdX18(address)", NOBODY)
    ]);
    clock2 = Number(numberAt(time));
    clockAt = performance.now();
    const supply = amountAt(coins2), at = Number(numberAt(slot)) / 2 ** 96, depth = Number(numberAt(liquidity)) || Number(seed), price = coinFirst ? at ** 2 : 1 / at ** 2;
    recent = [...recent.filter(([then]) => then > clock2 - RECENT), [clock2, price / (1 - opening().fee / 100)]];
    return last = {
      supply,
      burned: SIZE - supply,
      collected: amountAt(stream2),
      // One coin in HKT, and what one HKT and one ETH are worth in dollars.
      price,
      dollars: hktDollars ? amountAt(hktDollars) : 0,
      ether: etherDollars ? amountAt(etherDollars) : 0,
      inPool: Math.max(depth * (coinFirst ? at - start : 1 / at - 1 / start) / 1e18, 0),
      deeper: Math.max(depth / Number(seed) - 1, 0),
      forSale: Math.floor(Math.max(depth * (coinFirst ? 1 / at - 1 / end : at - end) / 1e18, 0) + 0.01),
      // whole coins that are still in the pool
      most: Math.floor(limit(supply) / (1 + slack()))
    };
  }
  const quoted = (from, to, given, hops) => ask(HOOKIT.router, "quoteExactIn(address,address,uint256,(address,uint256,uint8,uint160)[],address,uint256)", from, to, wei(given), table(hops), NOBODY, deadline());
  const answered = async (questions) => (await rpc.read(questions)).map((answer) => answer && amountAt(answer));
  const sole = async (question) => {
    const [said] = await answered([question]);
    return said ?? amountAt(await rpc.call(question));
  };
  const buying = (money, given) => quoted(MONEY[money].address, token, given, [...MONEY[money].hops, own]);
  const tooMany = () => Object.assign(Error("refused"), { refused: true, data: REFUSALS["MaxTxExceeded()"] });
  const plain2 = (money) => last.price / (1 - opening().fee / 100) * (money === "HKT" ? 1 : last.dollars / last.ether);
  async function costOf(coins2, money = "ETH") {
    const room2 = limit(), goal = Math.min(coins2 * (1 + slack()), room2), guess = goal * plain2(money);
    if (coins2 > room2) throw tooMany();
    const cost = await solve((given) => answered(given.map((one) => buying(money, one))), goal, guess * (off[money] || 1), off[money] ? 1.03 : 1.3);
    if (cost === null) throw Object.assign(Error("refused"), await rpc.call(buying(money, guess)).then(() => ({}), (error) => error));
    off[money] = cost / guess;
    return cost;
  }
  async function coinsFor(given, money = "ETH") {
    const coins2 = await sole(buying(money, given));
    if (coins2 > limit()) throw tooMany();
    return coins2;
  }
  return {
    token,
    id,
    launchedAt,
    fee,
    maker: addressAt(launch, 1),
    now,
    deadline,
    opening,
    slack,
    read,
    costOf,
    coinsFor,
    /** How many of the coins that a sum of money brings to insist on. */
    atLeast: (coins2) => coins2 / (1 + slack()) ** LOOSE,
    /** What selling this many coins pays right now. */
    worthOf: (coins2, money = "ETH") => sole(quoted(token, MONEY[money].address, coins2, [own, ...MONEY[money].hops])),
    /** A wallet can sign this: what Hookit owes it for coins that are not in a creature. It pays that to nobody but the one
        who asks. */
    collect: (address2) => ask(HOOKIT.vault, "withdraw(address,address,address)", token, HKT, address2)
  };
}

// js/ink/rpc.js
var PATIENCE2 = 9e3;
var SLOW = 2500;
var LAG = 3;
var LOOK_AGAIN = 900;
var LOOKS = 200;
var MOST_GAS = 16700000n;
var BLOCK = { to: MULTICALL, data: call("getBlockNumber()") };
var wait = (ms) => new Promise((done) => setTimeout(done, ms));
function createRpc(urls = CHAIN.rpcUrls) {
  let at = Math.floor(Math.random() * urls.length);
  let newest = 0, least = 0;
  async function askOne(url, method, params) {
    const answer = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(PATIENCE2),
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
    });
    const { result, error } = await answer.json();
    if (error?.data || /revert|insufficient funds/i.test(error?.message)) throw Object.assign(Error(error.message || "refused"), { refused: true, data: error.data?.data || error.data || "" });
    if (error || result === void 0) throw Error(error?.message || "No answer");
    return result;
  }
  async function ask2(method, params = [], blockOf) {
    const first = at;
    let problem, old = null;
    for (let i = 0; i < urls.length; i++) {
      const n = (first + i) % urls.length, began = performance.now();
      try {
        const result = await askOne(urls[n], method, params), block = blockOf?.(result);
        if (block < Math.max(newest - LAG, least)) {
          if (!old || block > old.block) old = { block, result };
          continue;
        }
        newest = Math.max(newest, block || 0);
        at = performance.now() - began > SLOW ? n + 1 : n;
        return result;
      } catch (error) {
        if (error.refused) throw error;
        problem = error;
      }
    }
    if (old) return old.result;
    throw problem;
  }
  let parcel = null;
  async function read(calls) {
    parcel ||= { calls: [BLOCK], answers: Promise.resolve().then(send) };
    const { answers } = parcel, from = parcel.calls.push(...calls) - calls.length;
    return (await answers).slice(from, from + calls.length);
  }
  async function send() {
    const { calls } = parcel;
    parcel = null;
    return apart(await ask2("eth_call", [{ to: MULTICALL, data: together(calls) }, "latest"], (answer) => Number(numberAt(apart(answer)[0]))));
  }
  return {
    ask: ask2,
    read,
    /** One question: a call that is run without being sent. Throws { refused, data } when the contract says no. overrides:
        what to pretend about some contracts for that moment. */
    call: (transaction, overrides) => ask2("eth_call", [transaction, "latest", ...overrides ? [overrides] : []]),
    /** Runs a transaction without sending it. Resolves to the gas to allow for it, throws { refused, data } when it
        would fail. room: gas on top, for work that can fall due before it lands. Gas that is not used costs nothing. */
    async rehearse(transaction, room2 = 6e4) {
      const [, gas] = await Promise.all([ask2("eth_call", [transaction, "latest"]), ask2("eth_estimateGas", [transaction]).catch((error) => error)]);
      if (gas instanceof Error) throw gas;
      if (BigInt(gas) > MOST_GAS) throw Error("This is more than one transaction can do");
      const allowed = BigInt(gas) * 5n / 4n + BigInt(room2);
      return "0x" + (allowed < MOST_GAS ? allowed : MOST_GAS).toString(16);
    },
    /** Waits for a sent transaction: its receipt with { worked }, or null when Ink takes too long. */
    async receipt(hash) {
      for (let i = 0; i < LOOKS; i++) {
        const receipt = await ask2("eth_getTransactionReceipt", [hash]).catch(() => null);
        if (receipt) {
          least = Math.max(least, Number(receipt.blockNumber));
          return { ...receipt, worked: receipt.status === "0x1" };
        }
        await wait(LOOK_AGAIN);
      }
      return null;
    }
  };
}

// js/ink/history.js
var STEP = 1e4;
var FEW = 6;
var MANY = 60;
var MOST = 1e3;
var PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
var hex = (n) => "0x" + n.toString(16);
async function eventsOf(rpc, contract, event, addresses2, first, last) {
  const topics = [EVENTS[event], ...addresses2.map((address2) => "0x" + address2.slice(2).toLowerCase().padStart(64, "0"))], steps = Math.ceil((last - first + 1) / STEP);
  if (steps > FEW) try {
    return await fromExplorer(contract, topics, first, last);
  } catch (error) {
    if (steps > MANY) throw error;
  }
  return fromNodes(rpc, contract, topics, first, last);
}
async function fromNodes(rpc, contract, topics, first, last) {
  const all = [];
  for (let from = first; from <= last; from += STEP) all.push(...await rpc.ask("eth_getLogs", [{ address: contract, topics, fromBlock: hex(from), toBlock: hex(Math.min(from + STEP - 1, last)) }]));
  return all;
}
async function fromExplorer(contract, topics, first, last) {
  const all = /* @__PURE__ */ new Map();
  for (let from = first; ; ) {
    const asked = new URLSearchParams({ module: "logs", action: "getLogs", fromBlock: from, toBlock: last, address: contract });
    topics.forEach((topic, i) => asked.set("topic" + i, topic));
    for (const [one, two] of PAIRS) if (topics[two]) asked.set(`topic${one}_${two}_opr`, "and");
    const { result } = await (await fetch(CHAIN.blockExplorerUrls[0] + "/api?" + asked)).json();
    if (!Array.isArray(result)) throw Error("The explorer does not say");
    for (const one of result) all.set(one.transactionHash + one.logIndex, one);
    const reached2 = Number(result.at(-1)?.blockNumber);
    if (result.length < MOST || reached2 === from) return [...all.values()];
    from = reached2;
  }
}

// js/ink/pyth.js
async function answerFor({ draw: draw2, own }, room2) {
  const said = await fetch(PYTH.numbers + draw2);
  if (!said.ok) throw Error("Pyth has not published it yet");
  const { value: { encoding, data } } = await said.json(), number = "0x" + (encoding === "hex" ? data : data.map((octet) => octet.toString(16).padStart(2, "0")).join(""));
  return { ...ask(PYTH.contract, "revealWithCallback(address,uint64,bytes32,bytes32)", PYTH.drawer, draw2, own, number), room: room2 };
}
var askedIn = ({ logs }) => new Map(logs.filter(({ address: address2, topics }) => address2.toLowerCase() === PYTH.contract.toLowerCase() && topics.length === 4).map(({ topics, data }) => [String(BigInt(topics[3])), data.slice(0, 66)]));

// js/ink/siphons.js
var ALL2 = (1n << 256n) - 1n;
var POTS = 6;
var WORDS = 40;
var LATEST = 16;
var HOLDERS = 2500;
var ROOM = 9e5;
var ROOM_TO_CLAIM = 34e5;
var SPARE = 100;
var PER_DRAW = 8;
var STARTS = ["Dived(address,uint64,uint256)", "Restyled(address,uint64,uint256)"].map((name) => EVENTS[name]);
var ids = (numbers) => table(numbers.map((number) => [number]));
function flagsIn(answer) {
  const flags = new Uint8Array(SIZE + 1);
  for (let i = 0; i < WORDS; i++) for (let bits = numberAt(answer, i), number = i * 256; bits; bits >>= 1n, number++) if (bits & 1n) flags[number] = 1;
  return flags;
}
var numbersIn = (answer) => Array.from(flagsIn(answer), (there, number) => there && number).filter(Boolean);
var introducing = (creatures, token) => ({ ...ask(creatures, "open(address)", token), room: ROOM });
async function createSiphons({ rpc, address: address2, coin }) {
  const [till, booth, looks, list] = (await rpc.read(["TILL()", "BOOTH()", "LOOKS()", "LIST()"].map((name) => ask(address2, name)))).map((answer, i) => i < 3 ? addressAt(answer) : answer);
  const [seed, draw2] = await rpc.read([ask(looks, "seed()"), ask(looks, "DRAW()")]);
  let introduced2 = false;
  const feeFor = async (many) => many ? numberAt(await rpc.call(ask(address2, "fee(uint256)", many))) : 0n;
  const withDraw = async (many, { more = 0, ...transaction }, value = 0n) => ({ ...transaction, room: ROOM + more, value: "0x" + (await feeFor(many) * 5n / 4n + value).toString(16) });
  const surface = (back, coins2, to, { wish = bytes("0x"), more = 0 } = {}) => ({ to: address2, room: ROOM + more, data: call("surface(uint256[],uint256,address,bytes)", ids(back), coins2 === null ? ALL2 : wei(coins2), to, wish) });
  return {
    address: address2,
    till,
    booth,
    withDraw,
    surface,
    /** Where everybody's looks come from: the contract with the code, Pyth's number, which draw it was, and the SHA-256 of the
        list that the code deals from it. */
    looks: { address: looks, seed: wordAt(seed), draw: Number(numberAt(draw2)), list: wordAt(list) },
    /** A page that shows one of them, made by the contract itself from nothing but what lies on Ink. */
    async drawnByInk(number) {
      const page = textAt(await rpc.call(ask(looks, "page(uint256)", number)));
      return page.slice(page.indexOf(",") + 1);
    },
    /** What it costs to draw this many, in ETH. */
    drawFor: async (many) => Number(await feeFor(many)) / 1e18,
    /** { held, latest, pots, toll, feeIsMandatory }. held: for each number 1 if somebody holds it. toll: the part of a coin
        that is burned with each one that goes back. */
    async read() {
      const [held, latest, toll, validator, , pots] = await rpc.read([
        ask(address2, "held()"),
        ask(address2, "latest()"),
        ask(address2, "toll()"),
        ask(address2, "getTransferValidator()"),
        ask(address2, "claim(address)", NOBODY),
        ask(address2, "pots()")
        // played through without happening, so that what trading has brought is in the pots already
      ]);
      const last = numberAt(latest);
      return {
        held: flagsIn(held),
        latest: Array.from({ length: LATEST }, (_, i) => Number(last >> BigInt(16 * i) & 65535n)).filter(Boolean),
        pots: Array.from({ length: POTS }, (_, i) => ({ inside: amountAt(pots, i * 3), shares: Number(numberAt(pots, i * 3 + 2)) })),
        toll: Math.min(amountAt(toll), 1),
        feeIsMandatory: addressAt(validator) !== NOBODY
      };
    },
    /** What a wallet has: its creatures, how many are on the way up, parts of coins here, coins that are loose in the wallet,
        and all of those to the last digit, what the pots owe it right now, and what Hookit owes it for its loose coins. */
    async wallet(who) {
      const [numbers, rising, change, loose, ether2, hkt, allowed, owed, waiting] = await rpc.read([
        ask(address2, "creaturesOf(address)", who),
        ask(address2, "risingOf(address)", who),
        ask(address2, "changeOf(address)", who),
        ask(coin.token, "balanceOf(address)", who),
        ask(MULTICALL, "getEthBalance(address)", who),
        ask(HKT, "balanceOf(address)", who),
        ask(coin.token, "allowance(address,address)", who, address2),
        ask(HOOKIT.vault, "withdrawableOf(address,address,address)", coin.token, HKT, who),
        ask(address2, "claim(address)", who)
        // played through without happening, and last, because it moves HKT
      ]);
      return {
        numbers: numbersIn(numbers),
        rising: Number(numberAt(rising)),
        change: amountAt(change),
        loose: amountAt(loose),
        allLoose: numberAt(loose),
        has: { ETH: amountAt(ether2), HKT: amountAt(hkt) },
        allowed: amountAt(allowed),
        owed: owed ? amountAt(owed) : 0,
        waiting: waiting ? amountAt(waiting) : 0
      };
    },
    /** Only who is there and how many are still coming: { numbers, rising } */
    async whoIsUp(who) {
      const [numbers, rising] = await rpc.read([ask(address2, "creaturesOf(address)", who), ask(address2, "risingOf(address)", who)]);
      return { numbers: numbersIn(numbers), rising: Number(numberAt(rising)) };
    },
    /** What a wallet has been sent since a block, by the pots for its creatures and by Hookit for coins that were loose in it:
        { newest, paid: [{ amount, block }] }. newest: the last block that this covers. age: how many seconds ago the coin was
        launched, because there is nothing to find before that. */
    async paid(who, since, age) {
      const newest = Number(await rpc.ask("eth_blockNumber")), first = Math.max(since, newest - Math.ceil(age) - SPARE, 0);
      const events = await Promise.all([eventsOf(rpc, address2, "Paid(address,uint256)", [who], first, newest), eventsOf(rpc, HOOKIT.vault, "Paid(address,address,address,uint256)", [coin.token, HKT, who], first, newest)]);
      return { newest, paid: events.flat().map(({ data, blockNumber }) => ({ amount: amountAt(data), block: Number(blockNumber) })) };
    },
    /** What waits for a wallet right now, from both. */
    async waits(who) {
      const [owed, waiting] = await rpc.read([ask(HOOKIT.vault, "withdrawableOf(address,address,address)", coin.token, HKT, who), ask(address2, "claim(address)", who)]);
      return (owed ? amountAt(owed) : 0) + (waiting ? amountAt(waiting) : 0);
    },
    /** Whose each creature is, '' for those in the water: holders[number] */
    async holders() {
      const starts = Array.from({ length: Math.ceil(SIZE / HOLDERS) }, (_, i) => i * HOLDERS + 1), all = [""];
      for (const answer of await rpc.read(starts.map((from) => ask(address2, "ownersOf(uint256,uint256)", from, Math.min(from + HOLDERS - 1, SIZE))))) for (const holder of numbersAt(answer)) all.push(holder ? "0x" + holder.toString(16).padStart(40, "0") : "");
      return all;
    },
    // ---- what a wallet can sign
    /** Brings coins from the wallet and dives with them, and with what is left over here. With nobody to bring up they wait here. */
    dive: (who, coins2, many) => withDraw(many, ask(address2, "dive(uint256,uint256,address)", wei(coins2), many, who)),
    reroll: (back, many) => withDraw(many, { to: address2, data: call("reroll(uint256[],uint256)", ids(back), many) }),
    restyle: (number) => withDraw(1, ask(address2, "restyle(uint256)", number)),
    claim: (who) => ({ ...ask(address2, "claim(address)", who), room: ROOM_TO_CLAIM }),
    /** Whether the creatures know their coin, and what makes them. */
    isIntroduced: async () => introduced2 ||= addressAt(await rpc.call(ask(address2, "coin()"))) !== NOBODY,
    introduce: () => introducing(address2, coin.token),
    /** Allows the contract with the creatures to take coins. */
    allow: (coins2) => ask(coin.token, "approve(address,uint256)", address2, wei(coins2)),
    // ---- dives that are under way
    /** The dives that a transaction has started: [{ draw, many, own }]. own: this side's part of the random number. */
    divesIn({ logs }) {
      const asked = askedIn({ logs });
      return logs.filter(({ address: who, topics }) => who.toLowerCase() === address2.toLowerCase() && STARTS.includes(topics[0])).map(({ topics, data }) => {
        const draw3 = String(numberAt(topics[2]));
        return { draw: draw3, many: topics[0] === STARTS[0] ? Number(numberAt(data)) : 1, own: asked.get(draw3) };
      });
    },
    /** Whether Pyth still owes the answer. */
    isOpen: async ({ draw: draw3 }) => numberAt(await rpc.call(ask(address2, "dives(uint64)", draw3)), 2) !== 0n,
    /** Brings the answer of a late one, see pyth.js. */
    answer: (dive) => answerFor(dive, 2e5 + 26e4 * PER_DRAW),
    /** Calls one off that has not been answered for an hour. The coins stay here. */
    giveUp: ({ draw: draw3 }) => ({ ...ask(address2, "giveUp(uint64)", draw3), room: ROOM })
  };
}

// js/lib/signal.js
function signal() {
  const listeners = /* @__PURE__ */ new Set();
  return {
    on(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    emit(value) {
      for (const fn of listeners) fn(value);
    }
  };
}

// js/lib/memory.js
function recall(key, fallback) {
  try {
    const text2 = localStorage.getItem(key);
    return text2 === null ? fallback : JSON.parse(text2);
  } catch {
    return fallback;
  }
}
function remember(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// js/lib/frame.js
var FRAMED = window.top !== window;

// js/ink/wallets.js
var LATE = 700;
var arrived = signal();
var announced = /* @__PURE__ */ new Map();
var PLAIN = "browser";
addEventListener("eip6963:announceProvider", ({ detail }) => {
  if (!detail?.provider) return;
  const { rdns: id, name } = detail.info;
  announced.set(id, { id, name, provider: detail.provider });
  arrived.emit(id);
});
dispatchEvent(new Event("eip6963:requestProvider"));
function present2() {
  if (FRAMED) return [];
  if (announced.size) return [...announced.values()];
  return window.ethereum ? [{ id: PLAIN, name: "Your browser wallet", provider: window.ethereum }] : [];
}
var loaded = new Promise((done) => {
  if (document.readyState === "complete") done();
  else addEventListener("load", done, { once: true });
});
var everybody = loaded.then(() => new Promise((done) => setTimeout(done, LATE)));
everybody.then(() => {
  if (!announced.size && window.ethereum) arrived.emit(PLAIN);
});
async function wallets() {
  if (!present2().length) await everybody;
  return present2();
}

// js/ink/wallet.js
var KEPT = "siphons.wallet";
function introduced() {
  const [one, two, ...more] = CHAIN.rpcUrls;
  return { ...CHAIN, rpcUrls: Math.random() < 0.5 ? [one, two, ...more] : [two, one, ...more] };
}
var declined = (error) => error?.code === 4001 || error?.code === "ACTION_REJECTED";
var firstOf = (accounts) => [accounts].flat().find((one) => /^0x[0-9a-f]{40}$/i.test(one))?.toLowerCase() || "";
var isInk = (id) => Number(id) === Number(CHAIN.chainId);
function createWallet() {
  const changed = signal();
  let provider = null, account = "";
  function settle(accounts) {
    const next = firstOf(accounts);
    if (next === account) return;
    account = next;
    changed.emit(account);
  }
  function use(wallet, addresses2) {
    if (provider !== wallet.provider) {
      provider?.removeListener?.("accountsChanged", settle);
      provider = wallet.provider;
      provider.on?.("accountsChanged", settle);
    }
    settle(addresses2);
  }
  async function onInk() {
    if (isInk(await provider.request({ method: "eth_chainId" }))) return;
    try {
      await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN.chainId }] });
    } catch (error) {
      if (declined(error)) throw error;
      await provider.request({ method: "wallet_addEthereumChain", params: [introduced()] });
    }
  }
  async function resume() {
    const wallet = !account && present2().find(({ id }) => id === recall(KEPT, ""));
    if (wallet) use(wallet, await wallet.provider.request({ method: "eth_accounts" }).catch(() => []));
  }
  arrived.on((id) => {
    if (id === recall(KEPT, "")) resume();
  });
  return {
    changed,
    resume,
    get account() {
      return account;
    },
    /** Whether the last visit ended with one. Then this one most likely starts with it, see resume(). */
    get kept() {
      return !!recall(KEPT, "");
    },
    async connect(wallet) {
      use(wallet, await wallet.provider.request({ method: "eth_requestAccounts" }));
      remember(KEPT, wallet.id);
      await onInk();
    },
    leave() {
      remember(KEPT, "");
      settle();
    },
    /** Asks the wallet to sign and send. Resolves to the hash. */
    async send(transaction) {
      try {
        await onInk();
        return await provider.request({ method: "eth_sendTransaction", params: [{ from: account, ...transaction }] });
      } catch (error) {
        throw Object.assign(Error(error?.message || ""), { code: error?.code, data: error?.data, byWallet: true });
      }
    }
  };
}

// js/ink/index.js
function createInk({ maker, symbol, known }) {
  const rpc = createRpc();
  return {
    rpc,
    wallet: createWallet(),
    wallets,
    /** Resolves to { coin, siphons }, or to null while there is no coin. */
    async find() {
      const found2 = known || maker && await findCoin(rpc, maker, symbol);
      if (!found2) return null;
      const [coin, siphons] = await Promise.all([createCoin({ rpc, ...found2 }), createSiphons({ rpc, address: found2.creatures, coin: found2 })]);
      return { coin, siphons };
    },
    /** What an address can pay with: { ETH, HKT }. */
    async purse(address2) {
      const [ether2, hkt] = await rpc.read([ask(MULTICALL, "getEthBalance(address)", address2), ask(HKT, "balanceOf(address)", address2)]);
      return { ETH: amountAt(ether2), HKT: amountAt(hkt) };
    }
  };
}

// js/lib/amounts.js
function ether(n) {
  if (!n) return "0";
  return n.toFixed(n >= 1 ? 3 : Math.min(3 + Math.floor(-Math.log10(n)), 8)).replace(/\.?0+$/, "");
}
var dollars = (n) => "$" + (n >= 1e3 ? Math.round(n).toLocaleString("en-US") : n >= 100 ? n.toFixed(0) : n.toFixed(2));
var coins = (n) => n >= 10 || !n ? Math.floor(n).toLocaleString("en-US") : n >= 1 ? n.toFixed(1) : ether(n);
var LEAST = 5e-3;
var part = (n) => n < 1 ? ether(n) : n.toLocaleString("en-US", { maximumFractionDigits: 2 });
var short = (address2) => address2.slice(0, 6) + "…" + address2.slice(-4);
var clock = (seconds) => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
var listed = (words2) => words2.length < 2 ? words2.join("") : words2.slice(0, -1).join(", ") + " and " + words2.at(-1);
function span(days) {
  const [n, unit] = days >= 1 ? [days, "day"] : days >= 1 / 24 ? [days * 24, "hour"] : [Math.max(days * 1440, 1), "minute"], whole2 = Math.round(n);
  return whole2 + " " + unit + (whole2 === 1 ? "" : "s");
}
var moment = (date) => date.toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

// js/model/pots.js
var NEEDS = [3, 10, 30, 75, 151];
var PARTS = [0.6, ...NEEDS.map(() => 0.08)];
var EASE = [1, ...NEEDS.map(() => 10)];
var reached = (species) => NEEDS.filter((need) => species >= need).length;
var sharesIn = (pot, { creatures, species }) => pot && species < NEEDS[pot - 1] ? 0 : creatures;
var flow = (pot, inside, days) => inside * days / (days + EASE[pot]);
var levels = (pots, { creatures, species }) => NEEDS.map((need, i) => {
  const { inside, shares } = pots[i + 1], short2 = Math.max(need - species, 0), all = short2 ? shares + creatures : Math.max(shares, creatures);
  return { need, short: short2, reached: !short2, pays: creatures && flow(i + 1, inside, 1) * creatures / all };
});
var income = (pots, who) => pots.reduce((sum, { inside, shares }, pot) => {
  const mine = sharesIn(pot, who);
  return mine ? sum + flow(pot, inside, 1) * mine / Math.max(shares, mine) : sum;
}, 0);

// js/model/water.js
function readWater(held) {
  const of = SPECIES.map(({ from, to }) => {
    let there = 0;
    for (let number = from; number <= to; number++) there += 1 - held[number];
    return there;
  });
  return {
    held,
    /** How many are in the water, and how many of a species. */
    size: of.reduce((sum, there) => sum + there, 0),
    of: (kind) => of[kind],
    /** One of a species that somebody holds, or 0. */
    heldOf(kind) {
      const { from, to } = SPECIES[kind];
      for (let number = from; number <= to; number++) if (held[number]) return number;
      return 0;
    }
  };
}

// js/model/log.js
function readLog(numbers, rankOf) {
  const standIn = /* @__PURE__ */ new Map(), doubles = [];
  for (const number of numbers) {
    const kind = speciesOf(number), other = standIn.get(kind);
    if (!other || rankOf(number) < rankOf(other)) standIn.set(kind, number);
    if (other) doubles.push({ number: standIn.get(kind) === number ? other : number, kind });
  }
  const has = (kind) => standIn.has(kind);
  return { standIn, doubles, missing: ALL.filter((kind) => !has(kind)), size: standIn.size, has, countOf: (one) => (has(one) ? 1 : 0) + doubles.filter(({ kind }) => kind === one).length };
}

// js/model/world.js
var MOST_BACK = 100;
function describe({ numbers, rankOf, water: water2, latest, pots, change, toll, early = false, ...more }) {
  const log = readLog(numbers, rankOf), who = { creatures: numbers.length, species: log.size };
  const shown = (number) => early || !!water2.held[number];
  return {
    numbers,
    log,
    water: water2,
    latest: latest.filter(shown),
    pots,
    change,
    toll,
    who,
    early,
    shown,
    // whether the looks of this creature may be seen. For as long as one is in the water nobody gets to
    doubles: log.doubles.slice(0, MOST_BACK).map(({ number }) => number),
    // as many as can go back in one go, the most common ones
    fromPots: income(pots, who),
    // HKT a day
    ...more
  };
}
var othersFor = (back, { change, toll }) => back ? Math.min(Math.floor(back * (1 - toll) + change + 1e-9), back) : 0;

// js/before/open.js
var EXAMPLES = "0x" + "151".repeat(21) + "0";
function openBefore({ ink: { wallet, purse }, table: table3, connect: connect2 }) {
  const changed = signal();
  let has = null;
  const look2 = () => describe({
    early: true,
    numbers: [],
    rankOf: table3.rankOf,
    water: readWater(new Uint8Array(SIZE + 1)),
    latest: [],
    pots: PARTS.map(() => ({ inside: 0, shares: 0 })),
    change: 0,
    toll: 0,
    logged: false,
    busy: false,
    rising: 0,
    dollars: 0,
    account: wallet.account
  });
  wallet.changed.on(async (who) => {
    has = null;
    changed.emit(look2());
    const found2 = who && await purse(who).catch(() => null);
    if (found2 && who === wallet.account) {
      has = found2;
      changed.emit(look2());
    }
  });
  wallet.resume();
  return {
    world: { look: look2, changed },
    deeds: {},
    // nobody can do anything until there is a coin, and then the page starts anew
    start: () => [{ label: "Meet all 151", href: "#species" }, { label: "How it works", href: "#how" }],
    ways: () => [],
    collect: () => null,
    yours: () => null,
    // there is nothing to convert or to collect yet
    none: ({ account }) => account ? { text: "You are connected" + (has ? ", with " + ether(has.ETH) + " ETH and " + coins(has.HKT) + " HKT on Ink" : "") + ". The coin is not live yet. As soon as it is, everybody you bring up hangs here, with the HKT they have earned you.", act: { label: "Disconnect", does: wallet.leave, main: false } } : { text: "Connect your wallet to see everybody you hold, how rare they are, and how much HKT they have earned you. The page only reads its address, so there is nothing to sign. The coin is not live yet, so for now this is empty for everybody.", act: { label: "Connect a wallet", does: connect2 } },
    more: { missing: () => [], own: () => [], any: () => [] },
    underPots: () => "They start to fill with the first trade.",
    views: []
  };
}

// js/live/beat.js
function createBeat(job, pace) {
  let timer2 = 0, turn2 = 0;
  async function now() {
    clearTimeout(timer2);
    const mine = ++turn2;
    await job();
    if (mine === turn2) timer2 = setTimeout(() => document.hidden ? document.addEventListener("visibilitychange", now, { once: true }) : now(), pace() * (0.8 + 0.4 * Math.random()));
  }
  return { now, stop() {
    turn2++;
    clearTimeout(timer2);
  } };
}

// js/deeds.js
function createDeeds({ world: world2, sea: sea2, toast: toast2, reveal, letGo: letGo2 }) {
  const won = (before) => {
    const now = NEEDS.slice(reached(before.who.species), reached(world2.look().who.species));
    return now.length ? "You share the pot for " + listed(now) + "." : "";
  };
  return {
    letGo: letGo2,
    /** Points at a species, once whatever dialog was open is gone. */
    show: (kind) => requestAnimationFrame(() => sea2.point(kind)),
    /** Makes a move and says what came of it, and also which pots it has brought within reach. words(result). next: where one
        may want to go then, { label, href }. */
    async make(move, words2, next) {
      const before = world2.look(), result = await move();
      if (result !== null) toast2([words2(result), won(before)].filter(Boolean).join(" "), { link: next });
      return result;
    },
    /** Makes a move that brings creatures up, and shows who they are. through(): it is under way, but nobody knows yet who
        comes. Resolves to whether it is. */
    async dive(move, through2) {
      const before = world2.look(), dive = await move();
      if (!dive) return false;
      through2?.();
      reveal(dive, before);
      return true;
    },
    /** Throws these back for as many others as that pays for. */
    reroll(numbers) {
      return this.dive(() => world2.reroll(numbers));
    }
  };
}

// js/ui/act.js
var away = (href) => /^https?:/.test(href) && { target: "_blank", rel: "noopener" };
var longer = (first, rest) => el("span", {}, first, el("span", { class: "longer" }, rest));
function act({ label, does, href, main, twice, off, title }) {
  const looks = ["btn", main && "main", twice && "twice"].filter(Boolean).join(" ");
  return href ? el("a", { class: looks, title, href, ...away(href) }, label) : el("button", { class: looks, title, disabled: off, onclick: does }, label);
}

// art/species/parts.js
var parts = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, field, glimmer, fin, tail, body, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, limb, trim, ribbon, eye, pair, lip, mark, detail, sigil, spark, light, star, id, round, rep, mood, row, swing, through: through2, whole: whole2, taper: taper2, membrane: membrane2, arc: arc2, box: box2 } = kit;
  const flesh = (points, { part: part2 = "mantle", shine, k = 1 } = {}) => {
    const b = box2(points), [x, y, w, h, q] = shine || [b.x0 + b.w * 0.3, b.y0 + b.h * 0.24, b.w * 0.17, b.h * 0.075, -24];
    return field(through2(points), round(b.x), round(b.y), b.w / 250 * k, b.h / 250 * k, part2) + (shine === false ? "" : inside(glimmer(round(x), round(y), round(w), round(h), q), part2));
  };
  const inside = (b, part2 = "mantle") => g(b, "", 1, ' clip-path="url(#' + id(part2) + ')"');
  const fins = (from, to, tips, { dip, fill: fill2 = fin, w = 1.5, rays: rays2 = 0.5 } = {}) => {
    const m = membrane2(from, to, tips, dip);
    return skin(m.edge, fill2, w) + (rays2 ? l(m.rays, I, 1, rays2) : "");
  };
  const swayed = (b, x, y, deg = 2.4, s = 5.2, lag = 0) => moving(b, sway(x, y, deg, s, lag));
  const arm = (points, from, to, { j, deg = 2.2, belly, steps, fill: fill2 = tail, plain: plain2 } = {}) => {
    const t = taper2(points, from, to, { belly, steps }), piece = j === void 0 ? skin(t.outline, fill2, 1.4) + (plain2 ? "" : trim(t.middle)) : ribbon(t.outline, t.middle, j);
    return j === void 0 ? swayed(piece, round(points[0][0]), round(points[0][1]), deg, 5 + points.length * 0.3, points[0][0] % 7 / 2) : limb(piece, j, round(points[0][0]), round(points[0][1]), deg);
  };
  const arms = (list, from, to, more = {}) => {
    const n = list.length, side = (right) => list.map((points, i) => {
      const [w0, w1] = [from, to].map((w) => Array.isArray(w) ? w[i] : w), t = taper2(points, w0, w1, more), at = Math.round(i * 3 / Math.max(n - 1, 1)), j = right ? 7 - at : at;
      return limb(ribbon(t.outline, t.middle, j), j, round(points[0][0]), round(points[0][1]), more.deg || 2.2, right);
    }).join("");
    return side(false) + flip(side(true));
  };
  const onArms = (list, share3 = [0.62, 0.5, 0.7, 0.55]) => {
    const n = list.length, left = [0, 1, 2, 3].map((i) => taper2(list[Math.round(i * (n - 1) / 3)], 4, 2).spot(share3[i]).map(round));
    return [...left, ...left.map(([x, y]) => [512 - x, y]).reverse()];
  };
  const around = (points, inset = 0.1) => {
    const b = box2(points), t = taper2([...points, points[0]], 2, 2);
    return rep8((i) => {
      const [x, y] = t.spot((i + 0.5) / 8);
      return [round(x + (b.x - x) * inset), round(y + (b.y - y) * inset)];
    });
  };
  const rep8 = (make) => Array.from({ length: 8 }, (_, i) => make(i));
  const cheek = (x, y, w = 13) => mood === "Angry" || !a2 ? "" : spark(e(x, y, w, round(w * 0.55), kit.sk.cheek, N, 0, 0.27));
  const profile = ([x, y, r2, tilt = 0, kind = "round"], [mx, my, mk = 0.9, mq = 8] = []) => cheek(x + round(r2 * 0.5), y + round(r2 * 1.65), round(r2 * 0.6)) + eye(x, y, r2, 1, kind, tilt) + (mx ? lip(mx, my, mk, mq) : "");
  const face2 = (x, y, sep, r2, [mx, my, mk = 1] = [], { kind = "round", tilt = 0 } = {}) => pair(x, y, sep, r2, kind, tilt) + (mx ? lip(mx, my, mk) : "");
  const TAILS = {
    fork: [[84, -88], [62, -34], [54, 0], [62, 34], [84, 88]],
    fan: [[70, -62], [92, -34], [98, 0], [92, 34], [70, 62]],
    moon: [[62, -118], [38, -44], [30, 0], [38, 44], [62, 118]],
    round: [[56, -44], [80, -26], [88, 0], [80, 26], [56, 44]],
    point: [[60, -26], [104, -12], [138, 0], [104, 12], [60, 26]],
    veil: [[104, -92], [112, -40], [92, 0], [112, 40], [104, 92]]
  };
  const tailfin = (kind, x, y, k = 1, q = 0, stalk = 16) => tr(x, y, swayed(fins([-10, -stalk / k], [-10, stalk / k], TAILS[kind], { fill: tail, dip: kind === "moon" ? 0.02 : 0.1 }), 0, 0, 5, 3.4), q, k);
  const swimmer = ({ hull, tail: t, back = "", over = "", front = "", eye: look2, mouth, crown, mark: m, detail: d, line, points, shine, inset }) => ({
    plate: back + (t ? tailfin(...t) : "") + (crown ? sigil(...crown) : "") + flesh(hull, { shine }) + (over && inside(over)) + (line ? trim(line, B) : "") + (m ? mark(...m) : "") + front + profile(look2, mouth) + (d ? detail(...d) : ""),
    points: points || around(hull, inset)
  });
  const bones = (x, y, n, dx, dy, h) => l(rep(n, (i) => "M" + (x + dx * i) + " " + (y + dy * i) + "q" + round(h * 0.3) + " " + round(h / 2) + " 0 " + h), K, 3.4, 0.55);
  return { flesh, inside, fins, swayed, arm, arms, onArms, around, rep8, cheek, profile, face: face2, tailfin, swimmer, gills: bones };
};

// art/species/fish.js
var fish = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, J, a: a2, V, moving, sway, swim, light, star, soft, spark, glow, dots, glimmer, trim, mark, detail, sigil, round, rep, water: water2, add, rad, id, u, lens, through: through2, whole: whole2, taper: taper2, membrane: membrane2, arc: arc2, eye, lip } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, profile, tailfin, swimmer, around, gills } = parts(kit);
  const teeth = (list, f = F) => list.map(([x, y, w, h, q = 0]) => tr(x, y, p("M-" + w + " 0L0 " + h + "L" + w + " 0Z", f), q)).join("");
  const band = (d, w) => l(d, K, w + 10) + l(d, F, w);
  return {
    "Sardines": () => {
      const slim = [[74, 262], [128, 226], [226, 214], [330, 232], [392, 252], [392, 272], [330, 296], [226, 312], [128, 300]];
      const mate = (x, y, k, lag) => tr(x, y, moving(tailfin("fork", 388, 262, 0.8, 0, 10) + skin(through2(slim), tail, 2.4) + l("M150 236Q250 226 360 254", F, 5, 0.4) + c(124, 254, 13, K, F, 3) + c(120, 250, 4, "#ffffff"), swim(6, -4, 4.6, lag)), 0, k);
      return swimmer({ hull: slim, tail: ["fork", 388, 262, 1, 0, 10], back: mate(112, 34, 0.72, 0.6) + mate(120, 226, 0.72, 2), crown: [212, 220, 0.8, -4], line: "M160 246Q270 238 380 260", front: fins([206, 262], [226, 288], [[274, 266], [284, 286], [262, 304]]) + gills(188, 238, 1, 0, 0, 44), eye: [122, 254, 20, 0], mouth: [88, 278, 0.7, 14], mark: [270, 268, 0.7, 2], detail: [320, 272, 0.8], shine: [210, 230, 60, 9, -2] });
    },
    "Clownfish": () => swimmer({
      hull: [[64, 268], [96, 192], [180, 134], [286, 136], [372, 196], [398, 222], [398, 276], [372, 304], [286, 360], [180, 362], [96, 330]],
      tail: ["round", 392, 250, 1.08, 0, 26],
      back: swayed(fins([168, 150], [366, 204], [[170, 88], [208, 66], [244, 90], [272, 80], [316, 88], [366, 128], [388, 168]]), 260, 170, 1.2) + fins([232, 350], [352, 312], [[246, 408], [292, 426], [340, 404], [372, 356]]),
      over: band("M176 110Q128 248 178 390", 30) + band("M284 110Q318 200 262 246Q318 296 284 390", 26) + band("M388 160Q364 250 388 330", 16),
      crown: [170, 144, 1, -14],
      mark: [232, 176, 0.7, 8],
      front: swayed(fins([210, 268], [214, 300], [[272, 226], [304, 256], [306, 292], [276, 322]]), 212, 284, 5, 3.2),
      eye: [122, 242, 25, 0],
      mouth: [90, 294, 1, 14],
      detail: [330, 300, 0.9],
      shine: [214, 164, 60, 17, -14]
    }),
    "Angelfish": () => swimmer({
      hull: [[56, 262], [130, 176], [214, 126], [308, 156], [372, 226], [372, 280], [308, 350], [214, 384], [130, 336]],
      tail: ["fan", 368, 253, 1, 0, 24],
      back: swayed(skin("M190 150C212 70 300 14 446 22C378 58 344 122 334 196Z", fin, 2) + l("M222 134Q276 64 400 34M262 140Q306 78 380 50M302 158Q324 104 362 78", I, 1.2, 0.55), 240, 150, 1.6) + swayed(skin("M190 360C212 442 300 498 446 490C378 454 344 390 334 312Z", fin, 2) + l("M222 378Q276 448 400 478M262 372Q306 434 380 462M302 354Q324 408 362 434", I, 1.2, 0.55), 240, 360, 1.6, 5.2, 1) + arm([[176, 356], [150, 420], [176, 470], [140, 520]], 9, 2, { plain: true }),
      over: rep(3, (i) => l("M" + [168, 256, 336][i] + " 90Q" + ([168, 256, 336][i] - 18) + " 250 " + [168, 256, 336][i] + " 410", D, 30, 0.62)),
      crown: [196, 134, 1, -20],
      line: "M110 300Q220 374 340 312",
      front: swayed(fins([220, 262], [222, 288], [[270, 240], [292, 262], [288, 292], [262, 306]]), 220, 276, 5, 3),
      eye: [132, 246, 25, 0],
      mouth: [90, 286, 0.9, 24],
      mark: [240, 190, 0.85, 10],
      detail: [282, 316, 1]
    }),
    "Butterflyfish": () => swimmer({
      hull: [[26, 278, 1], [92, 238], [138, 164], [232, 104], [334, 130], [392, 206], [404, 232], [404, 278], [392, 300], [334, 374], [232, 400], [138, 344], [92, 296]],
      tail: ["fan", 398, 255, 0.84, 0, 24],
      back: fins([150, 160], [384, 208], [[140, 100], [176, 62], [220, 52], [268, 58], [316, 82], [360, 118], [396, 166]]) + fins([176, 374], [384, 302], [[196, 432], [246, 450], [300, 436], [352, 396], [394, 344]]),
      over: l("M152 90Q110 250 156 420", D, 40, 0.75) + l("M250 80Q236 250 250 420M306 100Q292 250 306 410", F, 5, 0.4) + c(342, 178, 32, K, F, 7) + c(342, 178, 9, F, N, 0, 0.5),
      crown: [214, 106, 1.05, -8],
      mark: [236, 168, 0.8, 6],
      eye: [138, 252, 25, 0],
      mouth: [66, 282, 0.62, 14],
      front: swayed(fins([210, 274], [212, 300], [[258, 250], [282, 274], [276, 304], [250, 320]]), 210, 286, 5, 3),
      detail: [310, 330, 1]
    }),
    "Moorish Idol": () => swimmer({
      hull: [[22, 268, 1], [88, 232], [132, 162], [210, 116], [300, 140], [358, 210], [378, 236], [378, 276], [358, 300], [300, 366], [210, 392], [132, 340], [88, 288]],
      tail: ["fan", 372, 256, 0.8, 0, 22],
      back: swayed(skin("M168 142C196 60 262 18 352 26C446 38 486 128 470 262C460 178 430 104 366 92C318 88 300 130 316 168Z", fin, 2) + l("M200 118Q262 44 352 54Q428 66 456 160", F, 4, 0.55), 230, 140, 1.8) + fins([170, 372], [352, 304], [[210, 440], [268, 456], [322, 420], [366, 356]]),
      over: l("M126 90Q96 250 134 430", D, 46, 0.9) + l("M290 90Q262 250 290 430", D, 58, 0.82) + l("M200 90Q176 250 206 420", F, 8, 0.5) + l("M334 100Q318 250 336 400", F, 6, 0.5),
      crown: [172, 142, 0.9, -26],
      mark: [214, 184, 0.7, 4],
      eye: [128, 246, 24, 0],
      mouth: [58, 272, 0.58, 12],
      front: p("M60 236Q92 214 104 244Q82 238 66 252Z", A, K, 2) + swayed(fins([206, 278], [208, 302], [[250, 256], [270, 280], [262, 310], [238, 322]]), 206, 290, 5, 3),
      detail: [246, 330, 0.9]
    }),
    "Flying Fish": () => {
      const wing = (k, o) => g(skin("M186 252C190 160 250 60 366 12C382 40 398 58 424 70C408 88 410 108 430 126C404 138 400 158 412 178C380 180 360 196 356 218C318 214 262 224 230 276Z", fin, 2) + l("M206 250Q248 128 356 30M214 254Q280 142 410 76M222 260Q300 172 414 132M228 266Q300 208 398 184", I, 1.4, 0.6), "", o);
      return swimmer({
        hull: [[44, 300], [88, 254], [170, 236], [286, 256], [392, 296], [392, 318], [286, 340], [170, 348], [84, 332]],
        tail: ["fork", 386, 306, 0.92, 6, 11],
        back: tr(46, -6, swayed(wing(1, 0.62), 200, 250, 4, 2.6, 0.5), 12, 0.94),
        front: swayed(wing(1, 1), 200, 250, 4, 2.6) + gills(170, 270, 1, 0, 0, 50),
        crown: [120, 250, 0.8, -18],
        line: "M176 320Q280 326 376 310",
        eye: [104, 288, 23, 0],
        mouth: [64, 314, 0.75, 16],
        mark: [250, 292, 0.75, 8],
        detail: [310, 310, 0.8],
        shine: [150, 256, 44, 9, 2],
        points: [[356, 30], [250, 160], [410, 76], [414, 132], [300, 172], [398, 184], [470, 250], [350, 318]]
      });
    },
    "Barracuda": () => {
      const f = swimmer({
        hull: [[8, 262, 1], [88, 224], [180, 210], [310, 218], [418, 240], [418, 270], [310, 298], [180, 316], [92, 304], [52, 290]],
        tail: ["fork", 414, 255, 0.84, 0, 14],
        back: fins([196, 214], [240, 216], [[208, 172], [240, 156], [262, 182]]) + fins([326, 224], [368, 232], [[342, 176], [374, 164], [392, 196]]) + fins([326, 294], [368, 284], [[342, 338], [374, 350], [392, 318]]),
        over: rep(6, (i) => l("M" + (196 + i * 40) + " 200l-16 44", D, 13, 0.55)),
        crown: [150, 212, 0.8, -6],
        line: "M170 262Q290 246 410 256",
        eye: [128, 252, 23, 0],
        mark: [290, 272, 0.7, 0],
        detail: [222, 284, 0.9],
        shine: [200, 228, 66, 9, 0],
        front: p("M10 264L112 276L50 296Q24 282 10 264Z", K, I, 1.5) + teeth([[34, 268, 4, 15], [54, 271, 4, 18], [74, 273, 4, 15], [94, 275, 4, 12]]) + teeth([[46, 291, 4, -13], [68, 290, 4, -13], [88, 284, 3, -9]], I) + fins([176, 280], [186, 298], [[230, 276], [238, 294], [218, 312]]) + gills(160, 232, 2, 13, 2, 56)
      });
      return f;
    },
    "Sailfish": () => swimmer({
      hull: [[0, 246, 1], [96, 258], [142, 244], [206, 240], [312, 262], [404, 296], [404, 314], [312, 336], [206, 346], [136, 330], [104, 296], [88, 268, 1]],
      tail: ["moon", 400, 305, 0.8, 8, 10],
      back: swayed(fins([146, 262], [368, 284], [[128, 128], [156, 62], [200, 28], [248, 24], [294, 52], [332, 104], [362, 172], [386, 236]], { dip: 0.07 }), 250, 262, 1, 6) + arm([[196, 336], [214, 396], [258, 446]], 13, 2, { plain: true }),
      over: rep(7, (i) => l("M" + (204 + i * 28) + " " + (236 + i * 8) + "l-6 66", F, 4, 0.35)),
      line: "M190 300Q290 300 390 306",
      eye: [146, 280, 22, 0],
      mouth: [110, 300, 0.7, 18],
      mark: [262, 300, 0.75, 8],
      crown: [150, 250, 0.7, -22],
      detail: [320, 312, 0.8],
      shine: [214, 258, 46, 9, 6],
      front: dots([[182, 118, 5], [220, 92, 6], [262, 112, 5], [300, 140, 5], [206, 160, 4], [254, 170, 6], [306, 194, 4], [336, 212, 4]], D, 0.7) + fins([194, 310], [206, 328], [[256, 330], [262, 350], [236, 366]]),
      points: [[156, 62], [200, 28], [248, 24], [294, 52], [332, 104], [362, 172], [430, 236], [430, 380]]
    })
  };
};

// art/species/sharks.js
var sharks = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, I, F, D, K, N, A, M, C, B, a: a2, moving, sway, light, dots, trim, mark, detail, sigil, round, rep, add, lin, u, V, through: through2, whole: whole2, arc: arc2, eye, lip, pair, halo, id } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, profile, face: face2, tailfin, swimmer, around, gills } = parts(kit);
  const teeth = (list, f = F) => list.map(([x, y, w, h, q = 0]) => tr(x, y, p("M-" + w + " 0L0 " + h + "L" + w + " 0Z", f), q)).join("");
  const belly = (d) => p(d, F, N, 0, V ? 0.08 : 0.2);
  return {
    "Great White": () => swimmer({
      hull: [[12, 236, 1], [92, 180], [214, 150], [330, 192], [428, 246], [428, 264], [330, 322], [214, 352], [112, 344], [54, 296]],
      tail: ["moon", 424, 255, 0.98, 0, 10],
      back: skin("M196 164C214 104 254 66 306 52C288 100 296 146 322 192Z", fin, 2) + skin("M344 204Q362 172 392 166Q380 192 384 222Z", fin, 1.5) + skin("M340 312Q360 344 392 350Q380 324 382 290Z", fin, 1.5),
      over: belly("M20 250Q220 300 430 256V370H40Z") + l("M20 262Q220 306 430 262", I, 1.4, 0.5),
      eye: [118, 222, 20, 6],
      crown: [150, 168, 0.9, -14],
      line: "M214 222Q330 224 414 254",
      front: p("M52 282Q118 304 186 264Q182 330 112 342Q70 330 52 282Z", K, I, 2) + teeth([[70, 289, 6, 17], [86, 294, 7, 20], [104, 296, 7, 22], [122, 294, 7, 21], [140, 288, 7, 19], [157, 281, 6, 15]]) + teeth([[84, 330, 5, -13], [100, 337, 6, -15], [118, 339, 6, -15], [136, 332, 5, -13]], I) + rep(4, (i) => l("M" + (212 + i * 13) + " " + (222 + i * 2) + "q10 24 0 50", K, 3.6, 0.5)) + swayed(skin("M206 312C214 372 250 426 306 450C304 398 304 356 296 322Z", fin, 2) + l("M224 330Q246 398 290 432", I, 1, 0.5), 250, 316, 3, 4.4),
      mark: [280, 226, 0.7, 6],
      detail: [326, 280, 0.9]
    }),
    "Thresher Shark": () => swimmer({
      hull: [[14, 330, 1], [66, 276], [152, 250], [246, 278], [320, 314], [320, 336], [246, 370], [152, 392], [66, 374]],
      back: swayed(skin("M302 312C376 300 440 232 452 124C455 84 444 42 416 10C478 48 504 118 494 194C482 286 424 344 374 354C400 374 416 404 420 438C382 412 344 376 302 344Z", tail, 2) + l("M330 326Q458 294 474 136Q474 88 452 52", I, 1.2, 0.6) + trim("M330 326Q458 294 474 136"), 310, 326, 2.2, 4.6) + skin("M140 262C150 212 178 184 216 172C206 206 214 242 234 274Z", fin, 2),
      over: belly("M10 344Q150 380 330 332V410H20Z"),
      eye: [90, 310, 27, 0],
      mouth: [54, 350, 0.8, 18],
      crown: [106, 262, 0.85, -16],
      mark: [176, 292, 0.75, 8],
      detail: [248, 332, 0.9],
      front: rep(4, (i) => l("M" + (146 + i * 12) + " 306q9 20 0 42", K, 3.4, 0.5)) + swayed(skin("M150 356C140 410 152 456 188 490C204 446 206 400 206 364Z", fin, 2), 176, 360, 3, 4.2),
      shine: [128, 276, 40, 10, -14],
      points: [[404, 268], [452, 208], [470, 140], [462, 80], [380, 340], [180, 440], [186, 206], [404, 404]]
    }),
    "Goblin Shark": () => swimmer({
      hull: [[2, 158, 1], [92, 156], [168, 164], [262, 172], [352, 216], [430, 262], [430, 280], [348, 306], [258, 330], [176, 328], [128, 286], [108, 236], [54, 184]],
      tail: ["point", 426, 270, 0.84, -8, 11],
      back: skin("M226 178Q246 128 286 116Q284 150 304 192Z", fin, 1.6) + skin("M334 210Q352 176 384 170Q378 200 390 236Z", fin, 1.6) + fins([276, 322], [356, 300], [[288, 366], [326, 374], [358, 346]]),
      over: belly("M100 260Q260 300 440 272V350H120Z"),
      eye: [160, 214, 17, 6],
      crown: [196, 168, 0.75, 4],
      line: "M14 164Q110 178 170 186",
      front: swayed(skin("M130 244C96 250 66 272 58 302C84 326 140 332 184 302Z", body, 2) + p("M136 254C108 258 82 276 74 300C104 310 144 302 172 284Z", K, I, 1.2) + teeth([[84, 284, 3, 15, 12], [97, 275, 3, 17, 8], [111, 267, 3, 18, 4], [125, 260, 3, 18]]) + teeth([[92, 303, 3, -14], [108, 304, 3, -15], [126, 302, 3, -15], [144, 297, 3, -13]]), 168, 270, 3, 3.6) + rep(4, (i) => l("M" + (202 + i * 13) + " 232q9 22 0 46", K, 3.4, 0.5)) + swayed(fins([210, 316], [250, 324], [[214, 380], [248, 404], [282, 384]]), 230, 320, 3, 4.4),
      mark: [292, 236, 0.75, 14],
      detail: [320, 278, 0.9],
      shine: [240, 192, 48, 10, 12],
      points: [[34, 164], [92, 170], [262, 130], [366, 184], [500, 254], [248, 392], [326, 362], [410, 268]]
    }),
    "Old Shark": () => swimmer({
      hull: [[20, 272], [62, 200], [168, 158], [296, 178], [416, 244], [416, 268], [296, 338], [168, 360], [62, 332]],
      tail: ["fan", 410, 256, 1, 0, 14],
      back: skin("M250 168Q276 132 312 130Q304 158 318 190Z", fin, 1.6),
      over: belly("M20 300Q200 350 430 268V390H20Z") + rep(9, (i) => e(150 + i * 67 % 230, 190 + i * 43 % 120, 16 + i % 4 * 5, 8 + i % 3 * 3, D, N, 0, 0.42)) + rep(26, (i) => c(110 + i * 53 % 300, 180 + i * 37 % 150, 1.5 + i % 3, F, N, 0, 0.5)) + l("M60 300Q90 322 128 312M70 316Q96 334 130 326M96 196Q120 184 150 184", K, 3, 0.4),
      eye: [112, 236, 19, 4],
      mouth: [64, 296, 1, 14],
      crown: [156, 172, 0.95, -10],
      line: "M210 238Q310 236 404 256",
      front: swayed(l("M104 246Q88 288 104 322", F, 3, 0.8) + l("M101 300l-9 14M104 312l0 16M106 304l10 12", F, 2.4, 0.8), 106, 248, 6, 3.4) + rep(5, (i) => l("M" + (196 + i * 12) + " 222q9 24 0 52", K, 3.4, 0.45)) + swayed(fins([212, 332], [262, 342], [[214, 392], [250, 416], [294, 388]]), 236, 336, 3, 5),
      mark: [290, 214, 0.8, 8],
      detail: [330, 288, 0.9]
    }),
    "Cookiecutter": () => swimmer({
      hull: [[46, 252], [82, 196], [188, 180], [318, 204], [426, 242], [426, 262], [318, 296], [188, 316], [84, 306]],
      tail: ["fan", 420, 252, 0.8, 0, 12],
      back: skin("M300 206Q318 176 346 172Q342 194 352 220Z", fin, 1.5) + skin("M352 220Q366 194 390 190Q386 214 394 238Z", fin, 1.5) + [[96, 420, 30, -14], [186, 444, 22, 10], [396, 96, 26, 16], [318, 66, 17, -20]].map(([x, y, r2, q], i) => tr(x, y, moving(e(0, 6, r2, r2 * 0.7, M, I, 2) + e(0, 0, r2, r2 * 0.62, F, I, 2) + dots([[-r2 * 0.4, -2, 2.4], [r2 * 0.2, 3, 2.4], [r2 * 0.45, -4, 2], [-r2 * 0.05, -6, 2]].map((d) => d.map(round)), M), sway(0, 40, 4, 4.4 + i * 0.5, i)), q)).join(""),
      over: p("M150 160Q176 250 150 340H206Q230 250 206 160Z", D, N, 0, 0.8) + rep(16, (i) => c(222 + i * 13, 286 - i * 1.4, 3.4, F, N, 0, 0.9)) + rep(14, (i) => c(228 + i * 14, 272 - i, 2.6, F, N, 0, 0.6)),
      eye: [116, 236, 31, 0],
      crown: [150, 186, 0.85, -6],
      mark: [270, 224, 0.7, 4],
      front: e(58, 284, 21, 17, body, I, 3) + e(56, 285, 12, 9, K) + teeth([[50, 279, 3, 7], [57, 278, 3, 8], [64, 279, 3, 7]]),
      detail: [330, 262, 0.8]
    }),
    "Ghost Shark": () => {
      const seam = "M52 262Q78 236 112 252T170 236Q230 226 300 250T430 292";
      return swimmer({
        hull: [[30, 278], [52, 204], [126, 160], [228, 168], [324, 222], [416, 274], [508, 330, 1], [404, 302], [306, 312], [214, 340], [116, 350], [48, 326]],
        back: swayed(fins([164, 172], [246, 180], [[176, 64], [216, 96], [246, 128], [268, 158]], { dip: 0.1 }) + l("M170 172L176 60", F, 4), 200, 172, 2) + fins([270, 194], [430, 284], [[306, 172], [350, 194], [394, 226], [434, 262]], { dip: 0.06 }),
        over: l(seam, F, 2.6, 0.8) + rep(17, (i) => {
          const [x, y] = kit.taper([[52, 262], [84, 242], [112, 252], [170, 236], [240, 230], [300, 250], [370, 274], [430, 292]], 2, 2).spot((i + 0.5) / 17);
          return l("M" + round(x - 2) + " " + round(y - 8) + "l4 16", F, 2.4, 0.75);
        }),
        eye: [118, 220, 31, 0],
        crown: [150, 164, 0.8, -10],
        mark: [270, 214, 0.7, 14],
        shine: [196, 190, 46, 10, 6],
        front: p("M44 306Q66 318 92 308L90 324Q66 334 46 322Z", K, I, 1.5) + p("M56 311h10v12h-10ZM69 312h10v12h-10Z", F, K, 1) + swayed(fins([164, 304], [220, 330], [[176, 400], [222, 444], [276, 452], [316, 424], [324, 380]], { dip: 0.1 }), 190, 316, 4, 3.8),
        detail: [230, 290, 1],
        points: [[176, 78], [230, 116], [350, 200], [470, 308], [222, 432], [276, 440], [314, 412], [150, 330]]
      });
    },
    "Frilled Shark": () => {
      const spine = [[206, 188], [330, 200], [424, 266], [408, 372], [286, 424], [150, 418], [60, 466]], t = kit.taper(spine, 132, 14, { steps: 16 });
      return {
        plate: skin(kit.taper([[330, 420], [262, 440], [180, 440], [96, 466]], 6, 60).outline, fin, 1.4) + fins([330, 340], [430, 330], [[356, 300], [396, 288]], { rays: 0 }) + sigil(152, 120, 0.95, -14) + skin(t.outline, body, 2.4) + inside("") + trim(kit.through(spine.slice(1), false), B) + rep(6, (i) => tr(262 + i * 15, 196 + i * 6, p("M-12 -58Q18 -36 14 0Q18 34 -8 56Q6 30 2 0Q4 -30 -12 -58Z", i % 2 ? A : fin, I, 1.4), i * 5)) + flesh([[20, 178], [70, 124], [164, 106], [252, 134], [262, 196], [238, 262], [160, 284], [84, 262], [116, 220, 1]], { shine: [130, 130, 48, 11, -10] }) + p("M20 180Q104 204 178 186Q168 262 82 260Q92 220 20 180Z", K, I, 2) + rep(3, (k) => teeth(rep5((i) => [58 + i * 26 + k * 4, 196 + k * 17 + Math.abs(i - 2) * -2, 4, 12]))) + mark(196, 150, 0.7, 6) + profile([128, 150, 21, 4]) + detail(330, 260, 0.9, 40),
        points: [[300, 180], [380, 220], [420, 290], [396, 380], [300, 420], [214, 422], [130, 424], [80, 450]]
      };
    },
    "Whale Shark": () => {
      const head = whole2([[256, 116], [160, 122], [58, 158], [22, 214], [44, 268], [120, 322], [186, 372], [220, 430], [256, 446]]);
      return {
        plate: skin("M232 132C236 82 262 50 304 36C294 72 298 104 312 136Z", fin, 2) + bi(swayed(skin("M112 300C70 326 30 380 14 452C76 434 142 412 196 380Z", fin, 2) + l("M112 322Q66 370 36 430M136 338Q96 382 72 416", I, 1, 0.5) + trim("M112 314Q60 366 30 440", B), 140, 320, 2.4, 5.4)) + sigil(256, 118, 1.2) + flesh(head, { shine: [140, 150, 74, 13, -10] }) + inside(rep(34, (i) => c(40 + i * 79 % 440, 130 + i * 47 % 66, 4 + i % 3 * 2, F, N, 0, 0.82)) + p("M60 262Q256 316 452 262Q400 340 300 452H212Q112 340 60 262Z", F, N, 0, V ? 0.07 : 0.16) + l("M206 330V420M232 326V440M256 324V446M280 326V440M306 330V420", K, 2, 0.3)) + p("M52 246Q256 300 460 246Q438 284 256 300Q74 284 52 246Z", K, I, 2) + mark(256, 206, 0.9) + pair(256, 214, 186, 19, "ray") + (kit.emotion === "Fangs" ? teeth([[180, 276, 5, 12], [332, 276, 5, 12]]) : "") + bi(cheek(118, 230, 18)) + detail(256, 356, 1.2),
        points: [[40, 424], [70, 382], [110, 342], [150, 384], [362, 384], [402, 342], [442, 382], [472, 424]]
      };
    },
    "Megamouth": () => {
      const head = whole2([[256, 52], [168, 66], [96, 130], [66, 230], [70, 340], [124, 432], [200, 470], [256, 476]]);
      return {
        plate: bi(swayed(skin("M96 340C46 350 10 392 0 452C48 446 102 442 140 420Z", fin, 2), 110, 350, 2.4)) + skin("M226 66C232 26 252 8 286 0C280 26 284 48 294 68Z", fin, 1.6) + sigil(256, 58, 1.1) + flesh(head, { shine: [152, 118, 60, 16, -34] }) + p(through2(whole2([[256, 246], [160, 252], [106, 292], [104, 350], [150, 410], [256, 428]])), F, I, 3, 0.92) + p(through2(whole2([[256, 262], [168, 268], [122, 300], [122, 346], [162, 396], [256, 412]])), K) + e(256, 372, 82, 34, D) + e(256, 384, 58, 20, A, N, 0, 0.5) + rep(13, (i) => {
          const x = 134 + i * 20.3;
          return tr(round(x), round(272 + ((x - 256) / 128) ** 2 * 30), p("M-4 0L0 9L4 0Z", F));
        }) + mark(256, 118, 1) + pair(256, 192, 104, 24, "round") + bi(rep(4, (i) => l("M" + (84 + i * 9) + " " + (356 + i * 13) + "q-8 16 0 34", K, 3, 0.4))) + detail(256, 452, 0.9),
        points: [[30, 420], [74, 372], [112, 300], [150, 410], [362, 410], [400, 300], [438, 372], [482, 420]]
      };
    },
    "Megalodon": () => {
      const head = whole2([[256, 8], [150, 34], [60, 108], [14, 214], [6, 350], [40, 470], [120, 540], [256, 560]]), jaw = whole2([[256, 214], [170, 206], [92, 238], [58, 318], [72, 410], [146, 478], [256, 496]]);
      const blade = (w, h, front) => {
        const edge = (side) => "C" + round(side * w * 0.8) + " " + round(h * 0.38) + " " + round(side * w * 0.36) + " " + round(h * 0.74) + " 0 " + h;
        const back = "C" + round(w * 0.36) + " " + round(h * 0.74) + " " + round(w * 0.8) + " " + round(h * 0.38) + " " + w + " 0L" + w + " -14";
        const tooth = "M-" + w + " -14L-" + w + " 0" + edge(-1) + back + "Z", lee = "M" + round(w * 0.16) + " -14Q" + round(w * 0.14) + " " + round(h * 0.5) + " 0 " + h + back + "Z";
        return p(tooth, F, D, 1.4) + p(front ? lee : tooth, D, N, 0, front ? 0.16 : 0.5);
      };
      const row = (from, to, n, [w, h], front) => {
        const size = Array.from({ length: n }, (_, i) => 1 - 0.62 * Math.abs((i - (n - 1) / 2) / ((n - 1) / 2)) ** 1.5), sum = size.reduce((a3, b) => a3 + b);
        const shares = size.map((k, i) => (size.slice(0, i).reduce((a3, b) => a3 + b, 0) + k / 2) / sum);
        return kit.seats(jaw, from, to, shares).map(({ x, y, dx, dy }, i) => tr(round(x), round(y), blade(round(w * size[i]), round(h * size[i]), front), round(Math.atan2(-dx * 0.8, dy + Math.sign(dy) * 0.55) * 180 / Math.PI))).join("");
      };
      kit.add('<clipPath id="' + id("jaw") + '"><path d="' + through2(jaw) + '"/></clipPath>');
      const mouth = p(through2(whole2([[256, 300], [180, 306], [136, 350], [160, 420], [256, 446]])), A, N, 0, 0.26) + l(through2(jaw), M, 50, 0.5) + row(-2.85, 2.85, 12, [17, 50], false) + row(3.15, 8.85, 12, [14, 40], false) + row(-3, 3, 11, [32, 70], true) + row(3, 9, 11, [27, 56], true);
      return {
        plate: flesh(head, { shine: [138, 90, 80, 17, -36] }) + sigil(256, 40, 1.2) + p(through2(jaw), K) + g(mouth, "", 1, ' clip-path="url(#' + id("jaw") + ')"') + l(through2(jaw), I, 4) + mark(256, 96, 1.2) + pair(256, 160, 108, 22, "kraken", 8) + detail(416, 178, 1, 52) + bi(rep(4, (i) => l("M" + (20 + i * 5) + " " + (296 + i * 30) + "q12 8 17 24", K, 5, 0.4))),
        points: [[60, 118], [38, 200], [30, 290], [70, 470], [442, 470], [482, 290], [474, 200], [452, 118]]
      };
    }
  };
};
var rep5 = (make) => [0, 1, 2, 3, 4].map(make);

// art/species/deepfish.js
var deepfish = (kit) => {
  const { p, l, e, c, g, tr, bi, skin, fin, tail, body, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, add, rad, lens, u, sk, glimmer, soft, through: through2, whole: whole2, taper: taper2, eye, pair, lip } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, profile, tailfin, swimmer, around, gills } = parts(kit);
  const teeth = (list, f = F) => list.map(([x, y, w, h, q = 0]) => tr(x, y, p("M-" + w + " 0Q-1 " + round(h * 0.5) + " 0 " + h + "Q1 " + round(h * 0.5) + " " + w + " 0Z", f), q)).join("");
  const lamp2 = (x, y, r2) => light(x, y, round(r2 * 3)) + c(x, y, r2, a2 ? F : I);
  const lamps = (list) => list.map((q) => lamp2(...q)).join("");
  return {
    "Tuna": () => swimmer({
      hull: [[16, 260], [92, 190], [208, 152], [324, 182], [428, 242], [428, 258], [324, 320], [208, 352], [92, 328]],
      tail: ["moon", 424, 250, 1, 0, 8],
      back: fins([190, 160], [250, 160], [[200, 98], [232, 108], [260, 132]]) + skin("M268 168C278 116 310 86 354 76C328 106 318 142 322 186Z", fin, 2) + skin("M268 340C278 392 310 424 354 434C328 402 318 368 322 318Z", fin, 2) + rep(4, (i) => tr(344 + i * 19, 192 + i * 11, p("M-7 4L4 -15L9 6Z", tail, I, 1.2)) + tr(344 + i * 19, 310 - i * 12, p("M-7 -4L4 15L9 -6Z", tail, I, 1.2))),
      over: p("M0 276Q210 330 440 252V380H0Z", F, N, 0, V ? 0.08 : 0.2) + l("M84 214Q220 176 420 238", D, 9, 0.45),
      eye: [108, 240, 26, 0],
      mouth: [62, 284, 0.85, 14],
      crown: [146, 172, 0.85, -16],
      line: "M200 236Q310 226 420 248",
      front: gills(176, 220, 1, 0, 0, 78) + swayed(skin("M196 280Q250 268 304 300Q250 312 204 302Z", fin, 1.6), 198, 290, 4, 3.4),
      mark: [276, 206, 0.8, 10],
      detail: [280, 292, 0.9]
    }),
    "Sunfish": () => swimmer({
      hull: [[50, 262], [98, 160], [206, 106], [318, 116], [394, 160], [410, 250], [394, 346], [318, 392], [206, 400], [98, 356]],
      back: swayed(skin("M258 128C274 58 318 16 378 0C370 54 376 106 398 172Z", fin, 2) + l("M284 116Q314 52 356 26", I, 1.2, 0.5), 330, 130, 3, 4.6) + swayed(skin("M258 380C274 450 318 494 378 512C370 456 376 402 398 336Z", fin, 2) + l("M284 392Q314 456 356 484", I, 1.2, 0.5), 330, 376, 3, 4.6, 2) + fins([388, 150], [388, 356], [[430, 160], [450, 200], [458, 250], [450, 302], [430, 346]], { dip: 0.14, fill: tail }),
      over: l("M384 130Q362 250 384 380", I, 3, 0.5) + rep(14, (i) => c(180 + i * 61 % 200, 150 + i * 47 % 200, 3 + i % 4 * 2, F, N, 0, 0.32)),
      eye: [142, 232, 28, 0],
      mouth: [68, 276, 0.8, 0],
      crown: [186, 116, 1, -14],
      mark: [230, 180, 0.85, 6],
      detail: [300, 330, 1.1],
      front: swayed(fins([230, 262], [232, 296], [[276, 236], [302, 258], [302, 296], [276, 318]]), 230, 280, 6, 2.8),
      points: [[352, 40], [318, 100], [452, 210], [452, 300], [318, 408], [352, 470], [110, 330], [110, 186]]
    }),
    "Coelacanth": () => {
      const lobe = (x, y, q, k = 1, lag = 0) => tr(x, y, swayed(fins([-14, 26], [14, 26], [[-34, 62], [-14, 84], [12, 86], [34, 64]], { dip: 0.12 }) + skin("M-15 -10C-19 12 -20 26 -15 34Q0 42 15 34C20 26 19 12 15 -10Z", body, 1.6), 0, 0, 5, 4.4, lag), q, k);
      return swimmer({
        hull: [[26, 266], [72, 192], [178, 148], [300, 164], [400, 214], [424, 242], [424, 276], [400, 302], [300, 348], [178, 358], [72, 334]],
        back: fins([402, 206], [402, 312], [[430, 158], [474, 180], [484, 226], [510, 258], [484, 292], [474, 336], [430, 356]], { fill: tail, dip: 0.1 }) + fins([176, 160], [240, 156], [[176, 96], [204, 80], [232, 90], [256, 122]]) + lobe(318, 172, 198, 0.92) + lobe(330, 336, -18, 0.92, 1),
        over: rep(30, (i) => e(150 + i * 71 % 280, 176 + i * 41 % 160, 5 + i % 3 * 2, 3 + i % 2 * 2, F, N, 0, 0.5)),
        eye: [112, 244, 25, 0],
        mouth: [66, 296, 1, 12],
        crown: [124, 170, 0.9, -26],
        line: "M190 250Q300 240 410 258",
        front: gills(172, 214, 1, 0, 0, 92) + lobe(196, 320, 14, 1.12, 0.5),
        mark: [250, 196, 0.8, 4],
        detail: [282, 312, 1]
      });
    },
    "Lanternfish": () => swimmer({
      hull: [[44, 266], [84, 192], [178, 160], [300, 202], [404, 244], [404, 264], [300, 312], [178, 350], [84, 332]],
      tail: ["fork", 400, 254, 0.86, 0, 11],
      back: fins([190, 170], [286, 200], [[206, 108], [240, 104], [276, 130], [300, 168]]) + fins([214, 338], [310, 308], [[236, 386], [276, 386], [314, 350]]),
      eye: [126, 236, 37, 0],
      mouth: [70, 304, 0.9, 16],
      crown: [170, 170, 0.8, -10],
      mark: [252, 214, 0.75, 12],
      line: "M210 250Q310 246 396 254",
      front: lamps([[62, 268, 8], [122, 316, 6], [154, 328, 6], [188, 332, 6], [222, 326, 6], [256, 316, 6], [290, 302, 6], [324, 288, 5], [356, 276, 5], [176, 292, 5], [222, 290, 5], [268, 282, 5]]),
      points: [[122, 316], [188, 332], [256, 316], [324, 288], [240, 112], [470, 186], [470, 322], [176, 292]],
      shine: [216, 186, 44, 10, 14]
    }),
    "Hatchetfish": () => swimmer({
      hull: [[84, 262], [112, 186], [176, 142], [266, 140], [338, 192], [428, 236], [428, 254], [340, 274], [312, 338], [258, 414], [198, 430], [136, 380], [96, 318]],
      tail: ["fork", 424, 245, 0.74, 0, 10],
      back: fins([218, 144], [300, 164], [[232, 84], [266, 82], [298, 106], [316, 144]]) + fins([334, 270], [410, 256], [[344, 310], [376, 312], [404, 284]]),
      over: rep(9, (i) => l("M" + (170 + i * 20) + " 150L" + (150 + i * 20) + " 430", F, 3, 0.22)) + l("M120 300Q210 270 340 262", D, 10, 0.4),
      eye: [152, 206, 36, -14, "angler"],
      mouth: [104, 284, 0.9, 30],
      crown: [204, 142, 0.8, 2],
      mark: [254, 200, 0.7, 14],
      front: lamps([[128, 344, 5], [150, 372, 6], [174, 396, 6], [202, 408, 6], [230, 404, 6], [256, 386, 6], [278, 358, 6], [298, 326, 5]]),
      detail: [240, 310, 1],
      shine: [232, 158, 48, 10, 8],
      points: [[128, 344], [174, 396], [230, 404], [278, 358], [252, 92], [306, 124], [470, 190], [470, 302]]
    }),
    "Dragonfish": () => swimmer({
      hull: [[26, 214, 1], [74, 158], [150, 140], [240, 160], [330, 220], [404, 300], [470, 356], [474, 374], [392, 340], [306, 290], [222, 262], [168, 278], [112, 316], [54, 312], [104, 262, 1]],
      tail: ["fork", 470, 364, 0.62, 30, 9],
      back: fins([330, 218], [420, 312], [[372, 208], [406, 232], [430, 272]]) + fins([318, 298], [402, 346], [[322, 344], [352, 366], [390, 372]]),
      front: p("M24 218Q88 236 150 222Q158 270 58 308Q92 262 24 218Z", K, I, 2) + teeth([[44, 223, 4, 26], [66, 228, 4, 34], [90, 230, 4, 30], [114, 229, 4, 26], [136, 225, 3, 18]]) + teeth([[74, 298, 4, -28, -8], [96, 288, 4, -30, -8], [118, 275, 3, -24, -6]]) + swayed(l("M92 312C70 356 116 392 84 440", I, 4) + lamp2(84, 446, 13), 92, 312, 4, 4.6) + e(150, 214, 15, 8, A) + light(150, 214, 34),
      eye: [120, 184, 20, 4],
      crown: [162, 142, 0.8, -4],
      line: "M190 214Q300 236 380 316",
      over: lamps([[186, 256, 4], [222, 252, 4], [256, 264, 4], [288, 282, 4], [320, 302, 4], [352, 320, 4], [384, 336, 4]]),
      mark: [212, 188, 0.6, 18],
      shine: [186, 164, 44, 9, 16],
      points: [[84, 446], [186, 256], [256, 264], [320, 302], [384, 336], [402, 236], [354, 356], [500, 400]]
    }),
    "Viperfish": () => swimmer({
      hull: [[58, 206], [106, 152], [194, 140], [300, 186], [430, 262], [430, 278], [300, 292], [214, 300], [150, 284], [100, 252, 1]],
      tail: ["fork", 426, 270, 0.72, 10, 9],
      back: swayed(l("M176 146C190 60 90 20 48 74", I, 5) + lamp2(46, 82, 13), 176, 146, 3, 5) + fins([330, 200], [392, 236], [[354, 176], [388, 186], [402, 214]]) + fins([310, 292], [380, 282], [[320, 336], [356, 340], [386, 312]]),
      over: rep(5, (i) => l("M" + (230 + i * 40) + " 130l-26 60l26 60l-26 60", F, 2, 0.25)),
      front: skin("M92 262C50 300 34 356 50 404C104 396 168 346 206 288Z", body, 2) + p("M58 212Q104 234 158 226Q166 268 108 282Q74 306 62 350Q46 280 58 212Z", K, I, 1.5) + teeth([[76, 220, 4, 54, 6], [98, 226, 4, 66, 4], [124, 229, 4, 50], [146, 227, 3, 34]]) + teeth([[66, 336, 5, -118, -6], [86, 312, 5, -112, -4], [110, 294, 4, -76, 4], [132, 284, 3, -46, 8]]),
      eye: [140, 182, 26, 0],
      crown: [212, 146, 0.75, 8],
      line: "M220 220Q320 234 420 268",
      mark: [262, 200, 0.65, 18],
      detail: [320, 262, 0.8],
      shine: [226, 160, 44, 9, 18],
      points: [[46, 82], [220, 290], [270, 292], [320, 290], [376, 194], [346, 330], [484, 214], [484, 336]]
    }),
    "Fangtooth": () => swimmer({
      hull: [[42, 212, 1], [78, 132], [168, 88], [276, 104], [366, 186], [438, 246], [438, 270], [356, 332], [264, 402], [168, 420], [86, 384], [54, 332, 1], [120, 280, 1]],
      tail: ["fork", 434, 258, 0.66, 0, 14],
      back: fins([236, 100], [344, 168], [[262, 40], [304, 52], [340, 84], [366, 132]]) + fins([268, 396], [350, 336], [[292, 440], [334, 432], [364, 380]]),
      over: rep(11, (i) => l("M" + (214 + i * 37 % 190) + " " + (140 + i * 59 % 220) + "q12 -10 24 0t24 0", D, 5, 0.45)) + l("M214 180q30 40 6 88", D, 6, 0.5),
      front: p("M42 214Q132 246 220 212Q234 296 176 330Q120 356 56 336Q104 280 42 214Z", K, I, 2.4) + teeth([[66, 222, 7, 48, 4], [92, 230, 8, 62, 2], [124, 232, 8, 46], [156, 228, 8, 54, -4], [188, 220, 7, 36, -8]]) + teeth([[80, 338, 7, -40, -4], [108, 342, 8, -62, -4], [142, 336, 8, -48], [172, 324, 7, -40, 6]]) + swayed(fins([264, 268], [268, 300], [[314, 244], [338, 268], [334, 304], [306, 324]]), 266, 284, 5, 3.2),
      eye: [136, 166, 24, 4],
      crown: [190, 96, 0.95, -4],
      mark: [236, 142, 0.7, 14],
      detail: [230, 372, 1],
      shine: [178, 116, 54, 14, -8]
    }),
    "Barreleye": () => {
      add(rad("dome", [[C, 0.06], [C, 0.12, 60], [F, 0.34, 88], [F, 0.75]], 50, 46, 54));
      const barrel = (x, y, q) => tr(x, y, skin("M-24 30C-28 4 -26 -14 -20 -24H20C26 -14 28 4 24 30Q0 42 -24 30Z", tail, 1.6) + l("M-22 6Q0 14 22 6M-22 18Q0 26 22 18", I, 1.4, 0.6), q);
      return {
        plate: tailfin("fan", 430, 254, 0.8, 0, 16) + fins([268, 134], [372, 184], [[290, 82], [326, 82], [360, 112], [382, 152]]) + fins([262, 382], [360, 330], [[286, 430], [330, 424], [368, 376]]) + flesh([[196, 176], [276, 130], [368, 176], [436, 242], [436, 268], [362, 336], [268, 388], [166, 386], [82, 352], [34, 312], [70, 288], [150, 272]], { shine: [300, 162, 44, 11, 14] }) + trim("M260 256Q350 246 428 256", B) + swayed(fins([236, 286], [240, 324], [[300, 264], [326, 296], [318, 336], [280, 352]]), 238, 304, 5, 3.2) + mark(318, 212, 0.75, 14) + barrel(124, 212, -8) + barrel(204, 186, 8) + sigil(178, 84, 0.95, -10) + pair(164, 172, 41, 23, "angler", 0) + p("M46 300C10 176 88 70 204 74C272 78 304 116 312 158C256 186 196 214 156 266C124 296 82 304 46 300Z", u("dome"), F, 2.4) + l("M66 232Q70 142 146 102", "#ffffff", 5, 0.6) + l("M172 92Q190 88 204 90", "#ffffff", 4, 0.5) + c(64, 312, 4, K) + c(78, 306, 4, K) + lip(74, 334, 0.9, 16) + cheek(124, 330, 16) + detail(230, 356, 1),
        points: [[322, 92], [368, 130], [498, 210], [498, 304], [340, 412], [286, 420], [316, 300], [398, 254]]
      };
    },
    "Black Swallower": () => {
      add(rad("sack", [[C, 0.2], [M, 0.34, 60], [F, 0.5, 92], [F, 0.7]], 46, 40, 60));
      return swimmer({
        hull: [[20, 190], [70, 138], [176, 122], [304, 152], [430, 206], [430, 222], [304, 226], [196, 236], [96, 240], [40, 222]],
        tail: ["fork", 426, 214, 0.78, 8, 8],
        back: fins([216, 126], [308, 154], [[232, 74], [268, 72], [300, 94], [322, 130]]) + tr(208, 344, tr(0, 0, skin("M-96 6C-78 -38 -20 -52 40 -30C64 -20 82 -4 92 6C82 20 62 34 38 42C-20 60 -80 48 -96 6Z", tail, 2) + skin("M88 6L118 -26L112 6L120 38Z", tail, 1.6) + l("M-68 -8l16 16M-52 -8l-16 16", K, 5) + l("M-80 26Q-70 20 -58 26", K, 3) + l("M-20 -30Q-6 4 -20 42M10 -34Q22 4 10 46", I, 2, 0.5), 14)) + p("M84 216C34 300 72 452 216 462C358 468 384 318 330 214Z", u("sack"), I, 3) + l("M96 316Q104 408 176 436", "#ffffff", 6, 0.35),
        front: p("M24 200Q100 222 160 198Q160 236 88 236Q46 230 24 200Z", K, I, 1.6) + teeth([[44, 206, 3, 14], [62, 211, 3, 16], [82, 213, 3, 15], [102, 212, 3, 15], [122, 208, 3, 13], [140, 203, 3, 11]]) + swayed(fins([192, 194], [196, 214], [[238, 180], [256, 200], [242, 224]]), 192, 204, 5, 3.4),
        eye: [104, 170, 22, 0],
        crown: [150, 126, 0.8, -6],
        line: "M230 186Q330 186 420 214",
        mark: [270, 170, 0.65, 12],
        detail: [340, 196, 0.8, 10],
        points: [[70, 330], [100, 400], [168, 446], [250, 456], [326, 410], [352, 320], [490, 166], [276, 80]],
        shine: [196, 142, 50, 9, 6]
      });
    },
    "Tripod Fish": () => {
      const stilt = (d, x, lag) => swayed(l(d, K, 9, 0.4) + l(d, I, 6) + l(d, F, 2, 0.5) + e(x, 492, 16, 5, tail, I, 1.5), 180, 206, 1, 7, lag);
      return swimmer({
        hull: [[56, 182], [98, 136], [192, 118], [304, 142], [404, 178], [404, 194], [304, 212], [192, 226], [98, 220]],
        tail: ["fork", 400, 186, 0.84, 0, 8],
        back: l("M0 494H512", I, 1.6, 0.4) + stilt("M168 216C150 300 110 400 86 490", 86, 0) + stilt("M428 214C452 300 452 400 440 490", 440, 1.4) + rep(5, (i) => swayed(l("M" + (214 + i * 6) + " 150Q" + (252 + i * 30) + " " + (78 + i * 6) + " " + (268 + i * 50) + " " + (22 + i * 22), I, 3.4, 0.9), 220, 150, 3, 4 + i * 0.3, i * 0.5)) + fins([232, 126], [290, 140], [[250, 82], [276, 80], [298, 106]]),
        front: stilt("M192 218C214 300 252 400 272 490", 272, 0.7),
        eye: [112, 172, 20, 0],
        mouth: [76, 200, 0.8, 12],
        crown: [160, 124, 0.75, -8],
        line: "M190 176Q300 172 396 186",
        mark: [246, 166, 0.7, 8],
        detail: [310, 188, 0.8],
        shine: [196, 138, 44, 9, 6],
        points: [[132, 330], [98, 446], [226, 330], [262, 446], [452, 330], [446, 446], [268, 26], [460, 108]]
      });
    },
    "Rattail": () => swimmer({
      hull: [[18, 236, 1], [70, 168], [150, 132], [240, 156], [340, 226], [430, 292], [510, 342, 1], [418, 318], [324, 304], [234, 336], [148, 352], [76, 318], [54, 274]],
      back: fins([178, 144], [246, 166], [[184, 62], [216, 60], [244, 96], [262, 134]]) + fins([270, 180], [470, 316], [[306, 176], [352, 206], [398, 244], [442, 284], [480, 316]], { dip: 0.04 }) + fins([256, 326], [470, 330], [[290, 356], [340, 354], [392, 350], [440, 346]], { dip: 0.04 }),
      over: rep(9, (i) => l("M" + (190 + i * 30) + " " + (150 + i * 14) + "l-24 60l24 70", F, 2, 0.2)),
      eye: [134, 222, 38, 0],
      mouth: [70, 294, 0.85, 10],
      crown: [150, 136, 0.75, -10],
      front: swayed(l("M74 316Q66 348 84 366", I, 4) + c(84, 368, 4, F), 74, 316, 6, 3.6) + gills(202, 200, 1, 0, 0, 96) + swayed(fins([224, 256], [226, 282], [[278, 240], [302, 264], [290, 292], [262, 302]]), 224, 270, 5, 3.6),
      line: "M240 236Q340 266 460 326",
      mark: [262, 206, 0.7, 22],
      detail: [184, 324, 0.9],
      shine: [206, 164, 40, 10, 14]
    }),
    "Snailfish": () => swimmer({
      hull: [[28, 268], [62, 176], [164, 128], [276, 162], [366, 228], [446, 274], [506, 316, 1], [434, 306], [350, 310], [262, 360], [164, 394], [66, 364]],
      back: swayed(fins([236, 146], [500, 314], [[262, 106], [306, 118], [352, 148], [398, 188], [442, 232], [482, 278]], { dip: 0.05 }) + fins([260, 362], [500, 318], [[290, 408], [336, 400], [386, 376], [434, 352], [474, 334]], { dip: 0.05 }), 300, 260, 1.4, 4),
      over: e(204, 316, 60, 34, A, N, 0, 0.16) + rep(12, (i) => l("M" + (250 + i * 20) + " " + (180 + i * 10) + "l-10 " + (150 - i * 11), F, 2.4, 0.3)) + l("M230 246Q340 256 470 306", F, 4, 0.35),
      eye: [128, 228, 19, 0],
      mouth: [80, 292, 1.35, 8],
      crown: [166, 132, 0.9, -4],
      mark: [214, 184, 0.8, 12],
      detail: [150, 356, 1.1],
      front: swayed(fins([88, 356], [206, 376], [[62, 404], [90, 434], [128, 446], [168, 446], [206, 430], [230, 402]], { dip: 0.12 }), 146, 366, 3, 3.6) + swayed(fins([226, 268], [234, 318], [[286, 250], [318, 280], [316, 322], [282, 348]]), 230, 292, 5, 3.2),
      points: [[74, 412], [128, 436], [200, 424], [306, 128], [398, 196], [482, 284], [386, 366], [300, 296]]
    })
  };
};

// art/species/facing.js
var facing = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, glimmer, blink, water: water2, through: through2, whole: whole2, arc: arc2, taper: taper2, eye, lip, pair, pi } = kit;
  const { flesh, inside, fins, swayed, arm, arms, onArms, cheek, face: face2, around } = parts(kit);
  const fangs = (n, x0, x1, y, h, bend2 = 0, w = 6, f = F) => rep(n, (i) => {
    const s = i / (n - 1), x = x0 + (x1 - x0) * s, v = Math.abs(s - 0.5) * 2;
    return tr(round(x), round(y - bend2 * v * v), p("M-" + w + " 0Q-1 " + round(h * 0.5) + " 0 " + round(h * (i % 2 ? 0.66 : 1)) + "Q1 " + round(h * 0.5) + " " + w + " 0Z", f));
  });
  return {
    "Lionfish": () => {
      const quill = (q, len, from = 70) => {
        const s = q * pi / 180, at = (d) => [256 + d * Math.cos(s), 270 + d * Math.sin(s)], t = taper2([at(from), at(from + (len - from) * 0.55), at(len)], 15, 2, { steps: 4 });
        return swayed(skin(t.outline, fin, 1.6) + l(t.middle, F, 7, 0.55).replace("opacity", 'stroke-dasharray="9 15" stroke-linecap="butt" opacity'), 256, 270, 1.6, 5, (q + 360) % 7 / 2);
      };
      const web = (from, to, d) => skin(kit.membrane([256 + 60 * Math.cos(from * pi / 180), 270 + 60 * Math.sin(from * pi / 180)], [256 + 60 * Math.cos(to * pi / 180), 270 + 60 * Math.sin(to * pi / 180)], arc2(256, 270, d, d, from, to, 8), 0.1).edge, tail, 1);
      const angles = [-166, -148, -130, -112, -97, -83, -68, -50, -32, -14], low = [168, 152, 136], head = whole2([[256, 158], [188, 172], [138, 232], [146, 318], [202, 374], [256, 386]]);
      return {
        plate: web(-172, -8, 140) + web(130, 176, 132) + web(4, 50, 132) + angles.map((q, i) => quill(q, [214, 226, 232, 240, 246, 246, 240, 232, 226, 214][i])).join("") + bi(low.map((q, i) => quill(q, 214 - i * 14)).join("")) + bi(skin("M206 176C196 150 178 134 158 130C166 150 170 168 182 188Z", fin, 1.6)) + flesh(head) + inside(rep(4, (i) => l("M" + (166 + i * 60) + " 130Q" + (178 + i * 52) + " 250 " + (196 + i * 40) + " 400", D, 12, 0.5))) + sigil(256, 164, 0.95) + mark(256, 200, 0.8) + face2(256, 262, 52, 25, [256, 320, 1.1]) + bi(l("M236 372Q226 392 232 412", I, 5) + l("M214 366Q198 384 196 404", I, 4)) + detail(318, 330, 1, -40),
        points: [[50, 226], [106, 96], [196, 40], [90, 356], [422, 356], [316, 40], [406, 96], [462, 226]]
      };
    },
    "Pufferfish": () => {
      const ball = whole2([[256, 84], [156, 108], [90, 196], [92, 304], [160, 392], [256, 416]]), spike = (q, r2, h, w = 9) => {
        const s = q * pi / 180;
        return tr(round(256 + r2 * 1 * Math.cos(s)), round(250 + r2 * Math.sin(s)), p("M-" + w + " 0L0 -" + h + "L" + w + " 0Z", fin, I, 1.4), q + 90);
      };
      return {
        plate: rep(30, (i) => spike(i * 12 + 6, 158, 34)) + bi(swayed(fins([104, 236], [104, 292], [[40, 206], [24, 240], [26, 286], [48, 318]], { dip: 0.14 }), 100, 264, 7, 2.4)) + fins([226, 96], [286, 96], [[214, 48], [240, 34], [272, 34], [298, 48]]) + flesh(ball, { shine: [178, 142, 58, 22, -36] }) + inside(p("M60 300Q256 380 452 300V440H60Z", F, N, 0, V ? 0.08 : 0.24)) + rep(16, (i) => {
          const x = 150 + i * 83 % 214, y = 112 + i * 61 % 74;
          return p("M" + (x - 5) + " " + (y + 5) + "L" + x + " " + (y - 9) + "L" + (x + 5) + " " + (y + 5) + "Z", D, N, 0, 0.55);
        }) + sigil(256, 92, 1) + mark(256, 168, 0.95) + face2(256, 236, 82, 31, [256, 306, 1.7]) + detail(256, 372, 1.2),
        points: [[106, 130], [74, 220], [92, 330], [166, 400], [346, 400], [420, 330], [438, 220], [406, 130]]
      };
    },
    "Cowfish": () => {
      const cube = whole2([[256, 146], [156, 146], [106, 176], [96, 254], [106, 340], [150, 384], [256, 392]]);
      return {
        plate: tr(256, 118, swayed(fins([-26, 40], [26, 40], [[-44, -20], [-16, -36], [16, -36], [44, -20]]), 0, 40, 6, 3)) + bi(skin("M172 158C142 130 120 94 118 48C146 74 184 108 214 146Z", gloss, 2) + trim("M126 70Q150 116 184 144", B) + swayed(fins([104, 260], [104, 308], [[52, 238], [36, 268], [42, 304], [66, 326]]), 102, 284, 9, 1.8)) + flesh(cube, { shine: [156, 180, 46, 12, -12] }) + inside(l("M96 212Q256 190 416 212", I, 1.5, 0.45) + rep(18, (i) => c(126 + i * 73 % 262, 164 + i * 37 % 216, 6 + i % 3 * 3, D, N, 0, 0.32)) + p("M80 336Q256 366 432 336V420H80Z", F, N, 0, V ? 0.07 : 0.2)) + sigil(256, 148, 1.05) + mark(256, 196, 0.9) + face2(256, 256, 84, 28) + e(256, 324, 31, 22, tail, I, 2) + lip(256, 324, 1.3) + bi(swayed(fins([190, 386], [232, 392], [[184, 424], [206, 434], [236, 424]]), 210, 388, 6, 2.6)) + detail(344, 346, 1),
        points: [[124, 64], [46, 268], [118, 350], [208, 424], [304, 424], [394, 350], [466, 268], [388, 64]]
      };
    },
    "Frogfish": () => {
      const lump = [[256, 116], [176, 124], [122, 170], [88, 236], [96, 306], [140, 362], [206, 388], [306, 388], [372, 362], [416, 306], [424, 236], [390, 170], [336, 124]];
      const tuft = (x, y, q, k = 1) => tr(x, y, l("M0 0Q-6 -14 2 -26M4 0Q12 -10 14 -22M-4 0Q-14 -8 -18 -18", I, 2.6, 0.85), q, k), hand = skin("M150 340C116 356 88 386 76 430C66 448 72 458 88 452C92 464 106 466 114 456C124 468 140 464 144 450C162 452 170 440 164 424C166 400 178 384 196 370Z", tail, 2) + l("M90 444L104 410M114 452L122 414M142 446L142 412", I, 1.4, 0.6);
      return {
        plate: l("M0 456Q256 440 512 456", I, 1.4, 0.3) + swayed(l("M256 130C250 90 270 60 300 48", I, 5) + tr(306, 44, l("M0 0L-14 -14M0 0L4 -22M0 0L20 -12M0 0L20 6M0 0L2 18M0 0L-16 8", F, 4) + c(0, 0, 8, F) + light(0, 0, 40)), 256, 130, 4, 3.4) + fins([200, 134], [312, 134], [[188, 90], [214, 76], [240, 84], [280, 84], [306, 78], [326, 92]], { rays: 0.3 }) + flesh(lump, { shine: [170, 170, 44, 16, -34] }) + tuft(130, 168, -50) + tuft(94, 230, -80) + tuft(100, 302, -104) + tuft(382, 168, 50) + tuft(418, 230, 80) + tuft(412, 302, 104) + inside(rep(12, (i) => c(130 + i * 67 % 250, 150 + i * 43 % 80, 7 + i % 3 * 4, D, N, 0, 0.3))) + sigil(256, 124, 0.9) + mark(256, 172, 0.9) + bi(hand) + p("M128 296Q256 238 384 296Q366 342 256 346Q146 342 128 296Z", K, I, 2.4) + p("M176 322Q256 300 336 322Q300 342 256 342Q212 342 176 322Z", A, N, 0, 0.4) + pair(256, 214, 78, 21, "round") + lip(256, 262, 0.9) + detail(256, 370, 1),
        points: [[82, 440], [150, 440], [120, 210], [186, 380], [326, 380], [392, 210], [362, 440], [430, 440]]
      };
    },
    "Flounder": () => {
      const rim = arc2(256, 262, 214, 158, 200, 520, 26), flat = [[92, 250], [138, 172], [240, 140], [350, 166], [420, 236], [424, 296], [356, 356], [246, 382], [142, 350]];
      return {
        plate: g(tr(436, 268, swayed(fins([-10, -26], [-10, 26], [[44, -48], [64, -18], [64, 18], [44, 48]], { fill: tail }), 0, 0, 5, 3.4)) + skin(kit.membrane([110, 250], [110, 270], rim, 0.06).edge, fin, 1.4) + rep(22, (i) => {
          const [x, y] = rim[i + 2];
          return l("M" + round(256 + (x - 256) * 0.78) + " " + round(262 + (y - 262) * 0.78) + "L" + round(256 + (x - 256) * 0.95) + " " + round(262 + (y - 262) * 0.95), I, 1.2, 0.5);
        }) + flesh(flat, { shine: [214, 172, 62, 13, -8] }), "rotate(-16 256 262)") + inside(rep(9, (i) => c(210 + i * 71 % 200, 180 + i * 47 % 160, 13 + i % 3 * 4, N, F, 3, 0.45) + c(210 + i * 71 % 200, 180 + i * 47 % 160, 5, F, N, 0, 0.45))) + sigil(268, 148, 0.85, -10) + eye(162, 208, 27, 1, "round", -8) + eye(240, 176, 30, -1, "round", 8) + cheek(150, 262, 15) + cheek(262, 226, 14) + lip(134, 300, 1.35, 36) + mark(320, 232, 0.85, -14) + detail(286, 330, 1.1, -10) + dots([[60, 452, 4], [112, 470, 3], [180, 462, 5], [300, 474, 3], [388, 458, 5], [450, 470, 3]], I, 0.4),
        points: [[70, 326], [140, 400], [230, 428], [330, 398], [420, 320], [440, 200], [350, 110], [210, 100]]
      };
    },
    "Mudskipper": () => {
      const head = whole2([[256, 184], [190, 184], [132, 226], [106, 300], [132, 364], [200, 396], [256, 400]]);
      return {
        plate: swayed(fins([190, 200], [322, 200], [[132, 118], [156, 66], [206, 34], [256, 24], [306, 34], [356, 66], [380, 118]], { dip: 0.1 }), 256, 200, 1.4, 4.6) + p("M0 444Q120 424 256 436T512 440V512H0Z", D, I, 1.6, 0.9) + bi(skin("M142 336C108 348 84 380 76 420C96 430 130 432 156 424C166 402 176 386 194 372Z", tail, 2) + swayed(fins([92, 412], [152, 420], [[34, 452], [58, 476], [96, 486], [134, 480], [164, 462]], { dip: 0.12 }), 122, 416, 2, 4)) + flesh(head, { shine: [166, 246, 40, 14, -36] }) + inside(p("M100 330Q256 420 412 330V420H100Z", F, N, 0, V ? 0.08 : 0.22)) + bi(c(196, 176, 41, gloss, I, 2.2) + glimmer(182, 152, 15, 7, -30)) + mark(256, 236, 0.8) + pair(256, 176, 60, 25, "stalk") + bi(cheek(150, 300, 22)) + l("M144 318Q256 372 368 318", K, 5) + lip(256, 286, 1.1) + sigil(256, 196, 0.8) + detail(256, 378, 0.9) + moving(rep(3, (i) => c(66 + i * 170, 470 - i % 2 * 10, 5 + i, N, I, 2, 0.6)), swim(0, -8, 4)),
        points: [[58, 466], [96, 474], [134, 470], [170, 60], [342, 60], [378, 470], [416, 474], [454, 466]]
      };
    },
    "Blobfish": () => {
      const melt = whole2([[256, 92], [172, 106], [112, 170], [92, 256], [58, 326], [30, 392], [50, 442], [118, 446], [180, 462], [256, 452]]);
      return {
        plate: bi(swayed(fins([72, 330], [58, 400], [[24, 296], [2, 328], [0, 378], [20, 418]], { dip: 0.12 }), 66, 360, 4, 4.6)) + sigil(256, 96, 1.1) + flesh(melt, { shine: [178, 142, 50, 17, -34] }) + inside(l("M112 372Q160 402 206 392M400 372Q352 402 306 392M130 420Q190 442 256 430T382 420", D, 5, 0.35)) + mark(256, 150, 0.95) + pair(256, 224, 92, 20, "round") + bi(l("M142 252Q164 262 184 254", D, 4, 0.5)) + skin("M256 176C236 196 230 228 222 256C208 282 222 310 256 312C290 310 304 282 290 256C282 228 276 196 256 176Z", body, 2) + glimmer(242, 262, 11, 22, 12) + bi(e(240, 296, 5, 4, K)) + p("M134 372Q256 300 378 372Q380 392 364 388Q256 336 148 388Q132 392 134 372Z", tail, I, 2) + l("M142 380Q256 318 370 380", K, 4) + lip(256, 402, 1.2) + detail(360, 420, 1),
        points: [[24, 336], [48, 420], [120, 436], [190, 450], [322, 450], [392, 436], [464, 420], [488, 336]]
      };
    },
    "Monkfish": () => {
      const pan = whole2([[256, 186], [170, 192], [76, 226], [16, 300], [30, 370], [110, 420], [200, 436], [256, 438]]);
      return {
        plate: skin("M196 206C204 130 214 70 256 20C298 70 308 130 316 206Z", tail, 2) + fins([222, 90], [290, 90], [[190, 36], [214, 8], [256, -4], [298, 8], [322, 36]], { fill: tail }) + rep(17, (i) => {
          const s = i / 16, x = 26 + s * 460, y = 360 + 84 * Math.sin(s * pi) ** 0.7;
          return tr(round(x), round(y), swayed(p("M-8 -8Q-14 14 0 " + (24 + i % 3 * 8) + "Q12 14 8 -8Z", fin, I, 1.2), 0, 0, 7, 3 + i % 4 * 0.4, i % 5), round((0.5 - s) * 60));
        }) + flesh(pan, { shine: [146, 224, 58, 12, -18] }) + swayed(l("M256 198C252 150 288 110 330 104", I, 4.6) + p("M330 104Q344 88 360 92Q352 104 362 116Q344 122 330 104Z", F) + light(346, 104, 42), 256, 198, 4, 3.6) + p("M44 306Q256 254 468 306Q452 396 256 404Q60 396 44 306Z", K, I, 2.6) + p("M130 372Q256 330 382 372Q330 398 256 400Q182 398 130 372Z", A, N, 0, 0.36) + fangs(15, 62, 450, 284, 40, -24, 7) + fangs(15, 74, 438, 398, -40, 30, 7, I) + bi(c(186, 206, 27, gloss, I, 2)) + pair(256, 206, 70, 18, "stalk") + mark(256, 236, 0.7) + sigil(256, 196, 0.75) + lip(256, 264, 0.8) + detail(256, 422, 1),
        points: [[40, 400], [100, 440], [160, 462], [222, 470], [290, 470], [352, 462], [412, 440], [472, 400]]
      };
    },
    "Sea Devil": () => {
      const orb = whole2([[256, 118], [160, 134], [90, 214], [86, 320], [156, 406], [256, 428]]);
      return {
        plate: bi(swayed(fins([96, 270], [96, 306], [[44, 250], [30, 276], [38, 306], [58, 322]]), 94, 288, 9, 2)) + rep(12, (i) => {
          const q = -196 + i * 19.3, s = q * pi / 180;
          return tr(round(256 + 166 * Math.cos(s)), round(272 + 154 * Math.sin(s)), p("M-14 6L0 -24L14 6Z", tail, I, 1.4), round(q + 90));
        }) + swayed(skin("M238 132C236 98 244 78 256 58C268 78 276 98 274 132Z", tail, 2) + l("M256 46Q214 44 196 16M256 42Q246 14 226 -4M256 42Q270 14 290 -2M256 46Q300 42 318 18", I, 3.4) + [[196, 16], [226, 0], [290, 2], [318, 18]].map(([x, y]) => c(x, y, 5, F)).join("") + light(256, 46, 78) + soft(c(256, 48, 17, F)), 256, 132, 3, 4) + flesh(orb, { shine: [170, 172, 48, 17, -34] }) + inside(rep(9, (i) => {
          const x = 118 + i * 97 % 280, y = 156 + i * 53 % 70;
          return c(x, y, 13, D, N, 0, 0.35) + p("M" + (x - 6) + " " + (y + 4) + "L" + x + " " + (y - 12) + "L" + (x + 6) + " " + (y + 4) + "Z", F, N, 0, 0.5);
        })) + mark(256, 172, 0.85) + sigil(256, 136, 0.8) + p("M104 296Q256 246 408 296Q400 402 256 412Q112 402 104 296Z", K, I, 2.6) + p("M172 382Q256 346 340 382Q300 406 256 408Q212 406 172 382Z", A, N, 0, 0.4) + fangs(12, 122, 390, 278, 62, -22, 7) + fangs(11, 134, 378, 404, -52, 34, 7, I) + pair(256, 216, 86, 17, "kraken") + detail(150, 250, 0.8, -20),
        points: [[52, 288], [110, 150], [170, 116], [226, 2], [290, 2], [342, 116], [402, 150], [460, 288]]
      };
    },
    "Lumpsucker": () => {
      const ball = whole2([[256, 118], [166, 132], [106, 208], [108, 310], [172, 386], [256, 402]]), bump = (x, y, r2 = 11) => p("M" + (x - r2) + " " + (y + r2 * 0.7) + "Q" + (x - r2 * 0.5) + " " + (y - r2 * 1.5) + " " + x + " " + (y - r2 * 1.5) + "Q" + (x + r2 * 0.5) + " " + (y - r2 * 1.5) + " " + (x + r2) + " " + (y + r2 * 0.7) + "Z", tail, I, 1.4);
      return {
        plate: rep(13, (i) => {
          const q = -190 + i * 16.7, s = q * pi / 180;
          return tr(round(256 + 150 * Math.cos(s)), round(262 + 142 * Math.sin(s)), p("M-13 8Q-9 -20 0 -20Q9 -20 13 8Z", tail, I, 1.6), round(q + 90));
        }) + bi(swayed(fins([116, 262], [118, 312], [[62, 246], [46, 276], [54, 310], [78, 328]]), 112, 288, 11, 1.6)) + swayed(e(256, 412, 62, 26, tail, I, 2) + rep(7, (i) => l("M" + (210 + i * 15.3) + " 398v26", I, 1.4, 0.55)), 256, 390, 2, 3) + flesh(ball, { shine: [180, 172, 44, 16, -34] }) + inside(rep(5, (i) => bump(176 + i * 40, 160 - i % 2 * 8, 9)) + bi(bump(150, 214, 10) + bump(130, 262, 10) + bump(142, 316, 10) + bump(178, 356, 9))) + sigil(256, 126, 0.95) + mark(256, 192, 0.8) + face2(256, 256, 60, 33, [256, 320, 1.15]) + detail(256, 366, 1),
        points: [[58, 282], [120, 180], [176, 122], [206, 412], [306, 412], [336, 122], [392, 180], [454, 282]]
      };
    }
  };
};

// art/species/eels.js
var eels = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, glimmer, water: water2, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, box: box2, eye, lip, pair, field, id } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, profile, face: face2, tailfin, around } = parts(kit);
  const teeth = (list, f = F) => list.map(([x, y, w, h, q = 0]) => tr(x, y, p("M-" + w + " 0Q-1 " + round(h * 0.5) + " 0 " + h + "Q1 " + round(h * 0.5) + " " + w + " 0Z", f), q)).join("");
  const long = (points, from, to, { part: part2 = "mantle", steps = 18, belly } = {}) => {
    const t = taper2(points, from, to, { steps, belly }), b = box2(points);
    return { ...t, drawn: field(t.outline, round(b.x), round(b.y), (b.w + from) / 250, (b.h + from) / 250, part2) };
  };
  const dashes = (d, w, dash, color = D, o = 0.6) => l(d, color, w, o).replace("opacity", 'stroke-dasharray="' + dash + '" stroke-linecap="butt" opacity');
  const crest = (t, from, to, high, n = 14, side = 1, fill2 = fin) => {
    const root = [], tips = [];
    for (let i = 0; i <= n; i++) {
      const s = from + (to - from) * i / n, [x, y] = t.spot(s), [u1, v1] = t.spot(Math.max(s - 0.01, 0)), [u2, v2] = t.spot(Math.min(s + 0.01, 1)), m = Math.hypot(u2 - u1, v2 - v1) || 1, h = high * Math.sin(Math.PI * (0.12 + 0.8 * i / n)) ** 0.5;
      root.push([x, y]);
      tips.push([x + (v2 - v1) / m * h * side, y - (u2 - u1) / m * h * side]);
    }
    return skin(through2([...tips, ...root.reverse()]), fill2, 1.4) + l(tips.map(([x, y], i) => {
      const [rx, ry] = root[n - i];
      return "M" + round(rx) + " " + round(ry) + "L" + round(rx + (x - rx) * 0.92) + " " + round(ry + (y - ry) * 0.92);
    }).join(""), I, 1, 0.45);
  };
  const spots = (t, list) => list.map((s) => t.spot(s).map(round));
  return {
    "Garden Eels": () => {
      const stalk = (points, w, head, lag) => {
        const t = taper2(points, w, w * 1.08, { steps: 12 });
        return swayed(skin(t.outline, tail, 2) + dashes(t.middle, w * 0.5, "5 13", F, 0.4) + head, points[0][0], 512, 2.6, 5 + lag, lag);
      };
      const side = (x, k, lag) => tr(x, 0, stalk([[0, 530], [-6, 420], [14, 320], [2, 240], [-26, 206], [-62, 206]], 40, c(-62, 206, 23, tail, I, 2) + p("M-80 188H-40V226H-80Z", tail) + c(-58, 200, 10, K, F, 2.4) + c(-61, 197, 3, "#ffffff") + l("M-84 214Q-74 220 -66 216", K, 3), lag), 0, k);
      const main = taper2([[256, 530], [268, 440], [248, 340], [262, 250], [256, 176]], 88, 116, { steps: 12 }), hood = whole2([[256, 78], [206, 90], [184, 140], [190, 204], [216, 250], [256, 262]]);
      return {
        plate: side(132, 1, 0.4) + tr(512, 0, side(118, 0.92, 1.6), 0, "-1 1") + swayed(skin(main.outline, body, 2.2) + dashes(main.middle, 54, "7 17", F, 0.3) + trim(main.middle, B) + flesh(hood, { shine: [226, 112, 24, 9, -34] }) + sigil(256, 86, 0.85) + mark(256, 116, 0.6) + face2(256, 158, 34, 25, [256, 210, 0.95]) + detail(256, 300, 1), 256, 512, 1.4, 5.6) + p("M0 470Q90 446 176 462T340 458T512 466V512H0Z", D, I, 1.6) + dots([[60, 488, 3], [130, 482, 4], [214, 492, 3], [310, 484, 4], [398, 490, 3], [460, 482, 4]], I, 0.5),
        points: [[70, 206], [132, 330], [128, 440], [246, 330], [270, 420], [384, 440], [380, 330], [446, 190]]
      };
    },
    "Moray": () => {
      const t = long([[476, 470], [440, 360], [356, 280], [262, 236], [200, 212]], 170, 138);
      return {
        plate: p("M512 236C470 226 440 250 430 290C380 300 350 340 352 392C310 410 290 450 296 512H512Z", D, I, 1.6) + crest(t, 0.1, 1, 104, 14, -1) + t.drawn + inside(rep(26, (i) => {
          const [x, y] = t.spot(i / 26);
          return c(round(x + i * 37 % 90 - 45), round(y + i * 53 % 90 - 45), 7 + i % 3 * 3, D, N, 0, 0.45);
        })) + fins([160, 120], [300, 158], [[178, 72], [220, 66], [262, 82], [304, 116]], { rays: 0.4 }) + flesh([[14, 176], [66, 122], [160, 104], [262, 134], [318, 206], [300, 282], [214, 316], [118, 324], [38, 312], [112, 246, 1]], { part: "head", shine: [150, 130, 52, 11, -6] }) + inside(rep(14, (i) => c(150 + i * 61 % 160, 130 + i * 47 % 150, 5 + i % 3 * 3, D, N, 0, 0.42)), "head") + p("M16 180Q110 214 196 196Q218 262 122 292Q84 302 46 308Q96 252 16 180Z", K, I, 2) + p("M88 290Q130 262 190 262Q160 290 122 294Z", A, N, 0, 0.45) + teeth([[40, 190, 4, 22], [62, 196, 4, 28], [86, 200, 4, 26], [112, 202, 4, 24], [140, 201, 4, 20], [166, 199, 4, 16]]) + teeth([[66, 302, 4, -18, -10], [88, 299, 4, -22, -8], [112, 294, 4, -20, -6], [138, 285, 4, -16, -6]]) + profile([128, 158, 22, 0]) + sigil(196, 116, 0.85, 6) + mark(230, 168, 0.75, 14) + l("M30 158Q14 144 12 128", I, 5) + p("M320 512C318 450 350 420 392 420C396 380 440 362 470 392C496 372 512 380 520 390V520Z", M, I, 1.8, 0.96) + detail(420, 460, 1.2),
        points: [[110, 320], [204, 90], [286, 104], [352, 214], [416, 262], [296, 300], [360, 400], [470, 330]]
      };
    },
    "Ribbon Eel": () => {
      const t = long([[150, 142], [262, 104], [372, 148], [380, 240], [268, 268], [136, 292], [112, 384], [222, 430], [352, 404], [462, 452]], 58, 12, { steps: 34 });
      return {
        plate: crest(t, 0.06, 0.98, 50, 34, 1) + crest(t, 0.3, 0.98, 34, 28, -1) + t.drawn + trim(t.middle, B) + flesh([[44, 146], [92, 112], [168, 106], [198, 146], [172, 184], [104, 190], [54, 186], [110, 164, 1]], { part: "head", shine: [136, 120, 24, 6, -4] }) + p("M44 148Q88 164 122 156Q128 178 60 186Q96 166 44 148Z", K, I, 1.6) + swayed(p("M52 140C34 122 14 116 -2 122C8 138 26 148 50 150Z", A, K, 1.6) + p("M66 128C54 104 38 90 20 88C26 108 40 124 60 138Z", A, K, 1.6), 58, 140, 7, 2.8) + profile([124, 138, 18, 0]) + sigil(166, 110, 0.65, 4) + l("M74 186Q66 204 72 220M88 188Q84 204 92 218", A, 4) + mark(284, 120, 0.55, 10) + detail(200, 276, 0.9),
        points: spots(t, [0.22, 0.34, 0.44, 0.55, 0.66, 0.75, 0.85, 0.95])
      };
    },
    "Oarfish": () => {
      const t = long([[152, 176], [252, 150], [352, 188], [372, 282], [286, 344], [196, 384], [206, 462], [300, 540]], 96, 42, { steps: 26 });
      return {
        plate: crest(t, 0.04, 1, 74, 30, 1, A) + rep(6, (i) => swayed(l("M" + (132 + i * 7) + " 116Q" + (104 + i * 20) + " " + (60 - i * 4) + " " + (70 + i * 40) + " " + (26 + Math.abs(i - 2) * 6), A, 4) + p("M-9 0Q0 -22 9 0Q0 14 -9 0Z", A, K, 1.4).replace("<path", '<path transform="translate(' + (70 + i * 40) + " " + (24 + Math.abs(i - 2) * 6) + ')"'), 140, 116, 4, 3.8 + i * 0.2, i * 0.4)) + t.drawn + inside(dashes(t.middle, 60, "3 22", F, 0.4)) + trim(t.middle, B) + sigil(158, 126, 0.85, -6) + swayed(l("M150 226Q134 330 72 420", A, 4) + e(68, 428, 9, 15, A, K, 1.4) + l("M168 226Q160 340 116 446", A, 4) + e(112, 456, 9, 15, A, K, 1.4), 158, 226, 3, 5) + flesh([[56, 206], [92, 142], [160, 116], [214, 142], [226, 190], [194, 230], [122, 238], [68, 232]], { part: "head", shine: [150, 136, 28, 8, -10] }) + profile([128, 178, 25, 0], [84, 214, 0.8, 12]) + mark(290, 172, 0.6, 10) + detail(320, 306, 1, -30),
        points: [[110, 30], [190, 30], [270, 34], [402, 210], [404, 300], [72, 420], [114, 446], [260, 380]]
      };
    },
    "Gulper Eel": () => {
      const t = long([[318, 196], [414, 246], [452, 344], [390, 432], [284, 440], [236, 486]], 74, 8, { steps: 20, part: "rope" });
      return {
        plate: crest(t, 0.1, 0.9, 44, 16, 1) + t.drawn + trim(t.middle, B) + swayed(l("M238 484Q214 502 196 490", I, 4) + light(192, 488, 50) + c(192, 488, 9, a2 ? A : I), 260, 470, 6, 3.4) + skin("M46 148C-14 262 30 404 152 428C268 448 350 344 344 214C300 180 180 150 46 148Z", tail, 2.6) + p("M58 158C10 268 52 386 152 408C252 424 326 330 324 226C270 190 170 162 58 158Z", K) + p("M78 262C84 350 130 392 176 396C246 396 300 320 310 250C250 330 140 340 78 262Z", A, N, 0, 0.3) + l("M96 190C76 270 96 350 150 396M150 196C146 280 164 350 200 400M212 208C222 270 226 330 240 384", I, 1.4, 0.25) + flesh([[20, 128], [66, 84], [150, 72], [250, 104], [338, 170], [352, 226], [282, 196], [170, 168], [60, 166]], { shine: [120, 88, 44, 9, 0] }) + teeth(rep7((i) => [50 + i * 34, 160 + i * 5 + (i > 3 ? (i - 3) * 6 : 0), 3, 9])) + profile([82, 122, 17, 0]) + sigil(180, 84, 0.85, 14) + mark(206, 118, 0.7, 16) + detail(150, 418, 1.1, 8),
        points: [[62, 300], [100, 384], [176, 420], [264, 390], [428, 262], [456, 340], [396, 424], [300, 438]]
      };
    },
    "Sea Krait": () => {
      const t = long([[196, 156], [122, 214], [150, 300], [268, 318], [382, 300], [430, 372], [342, 444], [204, 430], [92, 470]], 74, 30, { steps: 30 });
      return {
        plate: tr(82, 474, swayed(fins([8, -14], [8, 14], [[-40, -34], [-62, -12], [-62, 14], [-40, 34]], { fill: tail }), 0, 0, 7, 3), -16) + t.drawn + inside(dashes(t.middle, 90, "24 26", K, 0.78) + dashes(t.middle, 90, "3 47", F, 0.7).replace('stroke-dasharray="3 47"', 'stroke-dasharray="3 47" stroke-dashoffset="-25"')) + trim(t.middle, B) + flesh([[70, 144], [118, 90], [204, 76], [276, 104], [290, 156], [246, 200], [156, 212], [86, 194]], { part: "head", shine: [190, 96, 38, 10, -8] }) + inside(p("M178 60H214V220H178Z", K, N, 0, 0.7), "head") + swayed(l("M72 176L30 186M30 186L12 176M30 186L16 200", A, 4), 72, 176, 8, 1.8) + profile([136, 136, 23, 0], [98, 178, 0.9, 10]) + sigil(232, 86, 0.8, 10) + mark(258, 142, 0.55, 14) + detail(300, 318, 1),
        points: spots(t, [0.2, 0.32, 0.43, 0.53, 0.63, 0.73, 0.83, 0.93])
      };
    },
    "Leviathan": () => {
      const hump = (points, w, lag) => {
        const t = taper2(points, w, w, { steps: 16 });
        return swayed(crest(t, 0.05, 0.95, w * 0.92, 12, 1) + skin(t.outline, tail, 2) + dashes(t.middle, w * 0.7, "3 17", F, 0.3) + trim(t.middle, B), 256, 512, 1, 7, lag);
      };
      const skull = whole2([[256, 98], [200, 104], [152, 142], [140, 206], [166, 268], [186, 336], [206, 398], [234, 432], [256, 438]]);
      const horn = taper2([[186, 136], [150, 96], [140, 44], [172, -6]], 44, 3), brow = taper2([[156, 170], [110, 150], [84, 110]], 28, 3), fang = taper2([[214, 388], [204, 428], [212, 462]], 17, 2);
      return {
        plate: hump([[-30, 420], [10, 250], [110, 170], [190, 260], [180, 420]], 92, 0) + tr(512, 0, hump([[-30, 420], [10, 250], [110, 170], [190, 260], [180, 420]], 92, 1.4), 0, "-1 1") + hump([[60, 560], [130, 440], [256, 410], [382, 440], [452, 560]], 118, 0.7) + bi(swayed(fins([150, 216], [172, 300], [[62, 176], [40, 222], [48, 270], [76, 312], [116, 340]], { dip: 0.1 }), 160, 260, 3, 4.4) + skin(horn.outline, gloss, 2) + trim(horn.middle, B) + skin(brow.outline, gloss, 1.6)) + flesh(skull, { shine: [200, 142, 30, 12, -30] }) + inside(rep(5, (i) => l("M" + (222 - i * 3) + " " + (300 + i * 22) + "Q256 " + (314 + i * 22) + " " + (290 + i * 3) + " " + (300 + i * 22), D, 4, 0.4))) + sigil(256, 112, 0.95) + mark(256, 156, 0.8) + pair(256, 226, 52, 25, "kraken", -10) + bi(e(236, 372, 9, 5, K) + p(fang.outline, F, K, 2)) + lip(256, 408, 1.5) + bi(swayed(l("M192 402Q150 440 148 496", I, 5) + c(148, 498, 5, F), 192, 402, 4, 4.4)) + detail(256, 342, 1.1),
        points: [[24, 300], [84, 194], [150, 210], [148, 492], [364, 492], [362, 210], [428, 194], [488, 300]]
      };
    },
    "Seahorse": () => {
      const curl = taper2([[268, 372], [312, 424], [298, 484], [238, 492], [206, 450], [232, 418], [262, 440]], 92, 9, { steps: 20 });
      return {
        plate: swayed(fins([318, 236], [326, 326], [[384, 208], [410, 246], [414, 290], [392, 334]], { dip: 0.12 }), 322, 282, 6, 2.2) + skin(curl.outline, body, 2) + dashes(curl.middle, 80, "3 13", D, 0.4) + trim(curl.middle, B) + flesh([[62, 214], [66, 186], [140, 176], [172, 128], [228, 98], [288, 112], [320, 162], [312, 216], [330, 268], [326, 340], [288, 396], [238, 398], [196, 346], [198, 278], [226, 230], [198, 228], [144, 222]], { shine: [232, 122, 34, 11, -10] }) + inside(rep(9, (i) => l("M190 " + (262 + i * 18) + "Q260 " + (284 + i * 18) + " 340 " + (246 + i * 18), D, 4, 0.4)) + p("M190 270Q230 330 260 400H180Z", F, N, 0, V ? 0.08 : 0.2)) + skin("M60 180C50 184 46 196 50 212C56 222 66 220 72 214L74 184Z", tail, 1.6) + rep(4, (i) => tr(300 + i * 9 - (i > 2 ? 8 : 0), 128 + i * 32, p("M-6 8L12 -10L10 14Z", fin, I, 1.4), i * 12)) + swayed(fins([244, 196], [246, 226], [[288, 176], [302, 200], [292, 226]]), 244, 210, 9, 1.8) + sigil(236, 102, 0.95, -4) + profile([194, 170, 25, 0], [108, 206, 0.7, 6]) + mark(258, 152, 0.6, 10) + detail(276, 336, 1.1),
        points: [[404, 246], [404, 300], [300, 140], [326, 208], [314, 440], [270, 486], [214, 456], [214, 330]]
      };
    },
    "Leafy Dragon": () => {
      const t = long([[178, 156], [238, 196], [262, 270], [336, 312], [420, 312], [456, 384], [406, 446], [344, 424]], 76, 9, { steps: 24 });
      const leaf = (x, y, q, k = 1, lag = 0) => tr(x, y, swayed(l("M0 0Q4 -26 0 -48", I, 4) + skin("M0 -40C-34 -44 -52 -72 -46 -104C-20 -98 -4 -78 0 -52C6 -84 24 -106 50 -110C52 -76 34 -48 4 -40Z", fin, 1.6) + l("M-4 -46L-36 -92M6 -48L40 -98", I, 1.2, 0.5), 0, 0, 5, 4.6, lag), q, k);
      return {
        plate: leaf(214, 172, 20, 0.9) + leaf(250, 224, 74, 0.82, 1) + leaf(330, 306, 6, 1.05, 0.5) + leaf(424, 306, 30, 0.8, 1.4) + leaf(290, 296, 190, 1, 0.8) + leaf(380, 326, 176, 0.92, 2) + leaf(454, 380, 96, 0.5, 1) + leaf(410, 446, 190, 0.5, 0.3) + leaf(226, 250, 236, 0.86, 1.7) + t.drawn + trim(t.middle, B) + leaf(182, 112, -6, 0.82, 0.6) + leaf(150, 214, 206, 0.74, 1.2) + flesh([[16, 236], [20, 214], [92, 178], [130, 126], [190, 102], [236, 130], [240, 178], [206, 214], [150, 218], [96, 218]], { part: "head", shine: [182, 122, 26, 8, -8] }) + skin("M14 206C4 212 2 230 10 242C18 248 28 242 30 234L28 210Z", tail, 1.6) + profile([166, 160, 22, 0], [92, 208, 0.65, -10]) + sigil(206, 112, 0.7, 14) + mark(210, 150, 0.45, 14) + detail(330, 318, 0.8),
        points: [[236, 84], [330, 190], [330, 250], [470, 214], [284, 398], [376, 426], [140, 300], [172, 26]]
      };
    },
    "Hippocamp": () => {
      const curl = taper2([[330, 330], [400, 372], [420, 446], [350, 488], [286, 456], [310, 410], [350, 424]], 148, 12, { steps: 22 }), mane = [[262, 70], [330, 62], [386, 96], [420, 150], [430, 210], [424, 264], [402, 312]];
      const leg = (x, y, q, lag) => tr(x, y, swayed(skin("M-18 -10C-30 30 -26 58 -12 84L-20 126Q0 138 22 126L12 84C24 56 26 24 20 -10Z", body, 2) + fins([-14, 84], [10, 86], [[-46, 104], [-40, 128], [-20, 142]], { rays: 0.4 }) + e(1, 128, 22, 9, F, K, 1.4), 0, 0, 5, 3.6, lag), q);
      return {
        plate: tr(286, 456, swayed(fins([-10, -10], [14, 14], [[-70, -26], [-84, 12], [-60, 50], [-16, 60]], { fill: tail }), 0, 0, 5, 3.6)) + swayed(fins([226, 92], [352, 330], mane, { dip: 0.1 }), 300, 200, 1.6, 4.6) + leg(246, 366, 34, 0) + skin(curl.outline, body, 2) + dashes(curl.middle, 120, "3 15", F, 0.28) + trim(curl.middle, B) + flesh([[60, 210], [98, 164], [156, 128], [186, 74, 1], [214, 104], [268, 124], [324, 190], [356, 270], [366, 350], [300, 402], [226, 382], [206, 316], [196, 252], [158, 250], [100, 262], [64, 246]], { shine: [250, 160, 34, 12, 34] }) + leg(212, 360, 58, 0.8) + skin("M192 78C184 48 192 22 212 4C228 30 228 62 216 100Z", body, 2) + p("M200 74C196 52 202 34 211 22C218 42 218 62 212 84Z", A, N, 0, 0.5) + sigil(166, 122, 0.7, -34) + profile([166, 176, 23, 0], [92, 234, 1, 8]) + e(80, 208, 5, 4, K) + mark(262, 214, 0.75, 40) + detail(300, 330, 1.2, -20),
        points: [[330, 72], [396, 120], [424, 200], [412, 290], [420, 410], [340, 474], [214, 470], [140, 440]]
      };
    }
  };
};
var rep7 = (make) => [0, 1, 2, 3, 4, 5, 6].map(make);

// art/species/rays.js
var rays = (kit) => {
  const { p, l, e, c, g, tr, bi, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, light, dots, trim, mark, detail, sigil, round, rep, star, soft, through: through2, whole: whole2, taper: taper2, eye, lip, pair, swing, field } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, face: face2 } = parts(kit);
  const whip = (points, w, more = "") => {
    const t = taper2(points, w, 3, { steps: 10 });
    return swayed(skin(t.outline, tail, 1.6) + trim(t.middle) + more, points[0][0], points[0][1], 4, 4.4);
  };
  const beating = (b, deg = 2.4) => {
    for (let j = 0; j < 8; j++) swing[j] = sway(256, 300, j > 3 ? -deg : deg, 4.6);
    return moving(b, sway(256, 300, deg, 4.6));
  };
  return {
    "Stingray": () => {
      const disc = whole2([[256, 84], [192, 112], [104, 176], [20, 262], [64, 318], [156, 366], [224, 392], [256, 398]]);
      return {
        plate: whip([[256, 372], [270, 430], [246, 480], [262, 540]], 34, p("M262 436L286 396L278 448Z", F, K, 1.6)) + bi(beating(skin("M196 116C150 130 40 220 4 268C20 316 110 382 226 408L232 380Q120 350 48 272Q110 190 196 116Z", fin, 1.4))) + bi(skin("M206 384C190 420 200 446 224 456C238 440 244 416 244 392Z", fin, 1.5)) + flesh(disc, { shine: [160, 172, 62, 14, -38] }) + bi(inside("") + trim("M190 130Q100 196 46 262Q110 326 220 372", B)) + inside(rep(14, (i) => c(80 + i * 97 % 360, 200 + i * 41 % 170, 8 + i % 3 * 5, N, F, 3, 0.5) + c(80 + i * 97 % 360, 200 + i * 41 % 170, 3, F, N, 0, 0.55))) + sigil(256, 112, 0.95) + mark(256, 158, 0.8) + face2(256, 216, 46, 25, [256, 270, 1.2]) + detail(256, 340, 1.2),
        points: [[30, 266], [86, 330], [150, 372], [120, 176], [392, 176], [362, 372], [426, 330], [482, 266]]
      };
    },
    "Eagle Ray": () => {
      const wing = "M256 128C214 148 160 176 104 168C62 160 30 128 -2 96C-6 178 22 268 92 308C146 338 210 346 256 366Z";
      return {
        plate: whip([[256, 340], [262, 410], [246, 470], [262, 540]], 24) + bi(beating(skin(wing, body, 2.2) + l("M20 140Q80 252 212 282M54 190Q120 276 222 306", I, 1.2, 0.5) + rep(17, (i) => c(36 + i * 53 % 200, round(176 + i * 53 % 200 * 0.32 + i * 29 % 74), 4 + i % 3 * 2.4, F, N, 0, 0.85)) + trim("M24 122Q88 204 214 166", B), 3)) + bi(skin("M214 350C196 384 206 410 228 420C240 404 246 384 246 356Z", fin, 1.5)) + skin("M208 114C206 78 222 52 256 46C290 52 306 78 304 114Z", tail, 2) + flesh(whole2([[256, 92], [212, 104], [192, 160], [196, 230], [222, 300], [256, 340]]), { shine: [222, 126, 26, 9, -40] }) + sigil(256, 60, 0.8) + mark(256, 128, 0.7) + face2(256, 184, 50, 23, [256, 240, 1.05]) + detail(256, 292, 1),
        points: [[24, 140], [70, 214], [130, 272], [190, 306], [322, 306], [382, 272], [442, 214], [488, 140]]
      };
    },
    "Electric Ray": () => {
      const disc = whole2([[256, 78], [146, 94], [64, 178], [58, 284], [134, 364], [256, 386]]), bolt = "M12 -52L-22 6H-2L-14 54L26 -10H4Z";
      return {
        plate: skin("M224 360C222 410 232 446 256 470C280 446 290 410 288 360Z", tail, 2) + swayed(fins([238, 452], [274, 452], [[206, 480], [222, 508], [256, 520], [290, 508], [306, 480]], { fill: tail }), 256, 450, 5, 3) + bi(skin("M190 366C170 392 176 420 200 430C218 418 230 398 232 374Z", fin, 1.5) + skin("M222 400Q206 420 214 440Q230 436 236 414Z", fin, 1.3)) + flesh(disc, { shine: [156, 134, 60, 16, -32] }) + inside(bi(e(128, 238, 50, 84, D, F, 2, 0.55) + light(128, 238, 90) + tr(128, 238, moving(p(bolt, F), kit.loop("scale", "1;1.12;1", 1.6)), 8, 1.1))) + bi(l("M30 150l22 14l-10 12l26 14M16 232l24 6l-8 14l24 8M40 330l20 -10l2 18l22 -8", F, 3, 0.8)) + sigil(256, 90, 1) + mark(256, 140, 0.8) + face2(256, 206, 44, 25, [256, 262, 1.2]) + trim("M96 338Q256 428 416 338", B) + detail(256, 332, 1.2),
        points: [[52, 176], [40, 250], [72, 324], [138, 372], [374, 372], [440, 324], [472, 250], [460, 176]]
      };
    },
    "Sawfish": () => ({
      plate: skin("M238 210L232 10Q256 -8 280 10L274 210Z", tail, 2) + bi(rep(9, (i) => p("M" + (234 - i * 0.3) + " " + (30 + i * 19) + "l-24 -7l22 -7Z", F, I, 1.4))) + l("M256 20V190", I, 1.6, 0.5) + skin("M214 380C212 450 230 520 240 560H272C282 520 300 450 298 380Z", body, 2) + bi(swayed(skin("M236 440Q180 456 168 500Q214 504 244 486Z", fin, 1.6), 236, 460, 4, 3.6)) + bi(swayed(skin("M206 216C150 250 70 300 22 370C80 372 166 392 226 420Z", fin, 2) + l("M194 250Q110 296 60 358M206 290Q140 330 110 368M212 330Q178 352 164 376", I, 1.2, 0.5) + trim("M190 236Q100 288 44 358", B), 214, 320, 2, 5)) + flesh(whole2([[256, 172], [214, 186], [180, 232], [176, 300], [198, 364], [224, 404], [256, 414]]), { shine: [216, 212, 26, 12, -46] }) + sigil(256, 192, 0.85) + mark(256, 222, 0.65) + face2(256, 268, 42, 25, [256, 326, 1.15]) + bi(l("M196 350q10 10 6 24M206 370q8 8 6 20", K, 3.4, 0.5)) + detail(256, 376, 1),
      points: [[50, 356], [96, 320], [150, 290], [214, 90], [298, 90], [362, 290], [416, 320], [462, 356]]
    })
  };
};

// art/species/cephalopods.js
var cephalopods = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, add, rad, u, limb, illuminated, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, box: box2, eye, lip, pair, mood } = kit;
  const { flesh, inside, fins, swayed, arm, arms, onArms, cheek, face: face2 } = parts(kit);
  const dashes = (d, w, dash, color = F, o = 0.5) => l(d, color, w, o).replace("opacity", 'stroke-dasharray="' + dash + '" stroke-linecap="butt" opacity');
  const lamp2 = (x, y, r2, f = F) => light(x, y, round(r2 * 3)) + c(x, y, r2, a2 ? f : I);
  const ring = (x, y, r2) => c(x, y, r2 + 4, K, N, 0, 0.5) + c(x, y, r2, N, A, round(r2 * 0.42)) + c(x, y, round(r2 * 0.34), A);
  return {
    "Blue Ring": () => {
      const limbs = [[[186, 252], [112, 262], [52, 232], [24, 176], [52, 146], [78, 172]], [[190, 268], [112, 308], [44, 322], [10, 384], [44, 414], [68, 384]], [[208, 280], [156, 356], [88, 402], [76, 466], [116, 478], [126, 444]], [[236, 286], [216, 372], [178, 434], [200, 494], [242, 482], [232, 448]]];
      const head = whole2([[256, 62], [206, 84], [150, 144], [140, 220], [180, 280], [256, 296]]);
      return {
        plate: arms(limbs, 46, 9) + sigil(256, 76, 1) + flesh(head, { shine: [196, 128, 44, 17, -38] }) + bi(ring(98, 254, 10) + ring(38, 216, 8) + ring(96, 312, 10) + ring(38, 340, 8) + ring(142, 364, 10) + ring(96, 410, 8) + ring(206, 384, 9)) + inside(ring(182, 150, 13) + ring(330, 150, 13) + ring(256, 108, 12) + ring(172, 246, 10) + ring(340, 246, 10) + ring(214, 104, 7) + ring(298, 104, 7)) + mark(256, 150, 0.7) + face2(256, 208, 46, 25, [256, 256, 1]) + detail(256, 282, 0.7),
        points: onArms(limbs, [0.7, 0.72, 0.7, 0.72])
      };
    },
    "Mimic Octopus": () => {
      const limbs = [[[212, 236], [136, 214], [92, 140], [118, 66], [74, 6]], [[206, 250], [112, 272], [48, 222], [14, 262], [-20, 236]], [[216, 262], [160, 330], [78, 338], [38, 410], [-4, 420]], [[236, 268], [228, 352], [172, 420], [186, 526]]], head = whole2([[256, 70], [208, 82], [176, 136], [178, 200], [212, 252], [256, 264]]);
      return {
        plate: arms(limbs, 38, 10, { plain: true }) + bi(limbs.map((q, i) => {
          const t = taper2(q, 38, 10);
          return swayedOn(kit, dashes(t.middle, 24, "13 15", F, 0.85), i);
        }).join("")) + bi(skin("M206 92C190 66 188 44 196 26C212 42 222 62 226 84Z", gloss, 1.8)) + sigil(256, 78, 0.8) + flesh(head, { shine: [216, 122, 26, 12, -36] }) + inside(l("M196 60Q180 150 206 270M316 60Q332 150 306 270", F, 13, 0.7) + l("M256 60V110", F, 10, 0.6)) + mark(256, 128, 0.6) + face2(256, 180, 40, 23, [256, 226, 0.95]) + detail(256, 250, 0.6),
        points: onArms(limbs, [0.82, 0.7, 0.66, 0.6])
      };
    },
    "Blanket Octopus": () => {
      const cape = "M206 170C130 170 70 200 34 268C-8 350 6 440 44 506C70 470 96 480 104 526C132 486 164 488 178 530C200 480 220 440 236 380C250 320 256 260 250 214Z", head = whole2([[256, 40], [200, 54], [160, 112], [164, 180], [206, 226], [256, 236]]);
      return {
        plate: bi(swayed(skin(cape, fin, 2.2) + l("M196 196C120 240 70 340 50 490M214 214C160 280 120 400 108 510M230 226C206 310 190 420 180 512", I, 3, 0.7) + [[96, 270, 15], [150, 246, 11], [58, 330, 12], [122, 336, 17], [182, 318, 12], [86, 398, 15], [146, 402, 12], [204, 396, 14], [58, 456, 10], [114, 462, 12], [178, 466, 13], [222, 300, 9]].map(([x, y, r2]) => e(x, y, round(r2 * 0.8), r2, A, F, 1.8, 0.66)).join("") + trim("M34 276C4 360 18 440 48 494", B), 230, 190, 2.2, 6)) + bi(arm([[222, 214], [186, 262], [206, 318], [176, 360]], 26, 5)) + sigil(256, 52, 1) + flesh(head, { shine: [206, 96, 34, 14, -36] }) + mark(256, 102, 0.75) + face2(256, 158, 44, 25, [256, 206, 1]) + detail(256, 224, 0.7),
        points: [[36, 330], [50, 440], [108, 470], [178, 470], [334, 470], [404, 470], [462, 440], [476, 330]]
      };
    },
    "Argonaut": () => {
      const shell = [[250, 150], [340, 96], [440, 130], [498, 230], [492, 344], [430, 436], [326, 466], [246, 430], [262, 340], [286, 260]], hub = [330, 312];
      const limbs = [[[142, 316], [88, 344], [40, 330], [14, 372]], [[160, 334], [116, 392], [60, 404], [44, 462]], [[186, 344], [162, 416], [110, 446], [120, 510]], [[214, 346], [220, 420], [180, 470], [206, 524]]];
      return {
        plate: skin(through2(shell), body, 2.4) + field(through2(shell), 370, 290, 1.02, 1.42, "shell") + inside(rep(13, (i) => {
          const q = (-128 + i * 21) * Math.PI / 180;
          return l("M" + hub.join(" ") + "Q" + round(hub[0] + 100 * Math.cos(q + 0.24)) + " " + round(hub[1] + 110 * Math.sin(q + 0.24)) + " " + round(hub[0] + 210 * Math.cos(q)) + " " + round(hub[1] + 220 * Math.sin(q)), D, 7, 0.55);
        }), "shell") + arc2(368, 288, 132, 178, -118, 78, 13).map(([x, y]) => c(x, y, 6, F, D, 1.6)).join("") + glimmer(420, 150, 40, 12, 34) + swayed(skin("M196 188C210 120 262 74 330 70C300 110 300 170 330 214C350 250 330 290 286 292C250 262 216 232 196 188Z", fin, 2) + l("M222 190Q246 120 308 88M246 214Q270 150 296 130", I, 1.3, 0.5), 220, 210, 2, 5) + limbs.map((q, i) => arm(q, 34, 8, { j: i })).join("") + sigil(172, 142, 0.9, -14) + flesh([[172, 134], [112, 156], [80, 220], [92, 292], [146, 340], [216, 344], [262, 296], [264, 216], [234, 156]], { shine: [130, 184, 30, 13, -40] }) + mark(184, 190, 0.7, -8) + face2(162, 246, 42, 25, [158, 298, 1]) + detail(230, 306, 0.8),
        points: [...limbs.map((q, i) => taper2(q, 4, 2).spot([0.7, 0.6, 0.6, 0.6][i]).map(round)), [330, 82], [482, 270], [440, 420], [330, 454]]
      };
    },
    "Flapjack Octopus": () => {
      const cake = whole2([[256, 146], [168, 154], [84, 206], [36, 292], [46, 340], [104, 366], [180, 380], [256, 384]]);
      return {
        plate: bi(rep(4, (i) => {
          const x = 78 + i * 46, y = 350 + [0, 14, 22, 26][i];
          return moving(skin("M" + (x - 25) + " " + (y - 24) + "Q" + (x - 26) + " " + (y + 40) + " " + x + " " + (y + 48) + "Q" + (x + 26) + " " + (y + 40) + " " + (x + 25) + " " + (y - 24) + "Z", tail, 1.8) + c(x, y + 22, 6, N, F, 2.4) + c(x, y + 5, 7, N, F, 2.4), swim(0, 5, 3.4 + i * 0.3, i * 0.4));
        })) + bi(swayed(skin("M190 164C170 120 146 96 116 92C108 124 126 156 160 180Z", gloss, 2) + p("M176 158C160 128 142 112 126 108C126 130 140 150 160 164Z", A, N, 0, 0.5), 178, 166, 9, 2.6)) + sigil(256, 152, 1) + flesh(cake, { shine: [160, 194, 60, 15, -22] }) + inside(p("M20 320Q256 420 492 320V420H20Z", F, N, 0, V ? 0.07 : 0.17)) + mark(256, 192, 0.9) + face2(256, 262, 76, 35, [256, 326, 1.2]) + detail(256, 360, 1),
        points: [[52, 366], [124, 384], [170, 392], [216, 396], [296, 396], [342, 392], [388, 384], [460, 366]]
      };
    },
    "Dumbo Octopus": () => {
      const limbs = [[[142, 286], [88, 336], [54, 408], [24, 420], [10, 392]], [[170, 298], [130, 372], [112, 456], [80, 478], [60, 452]], [[204, 306], [184, 388], [186, 470], [158, 504], [134, 482]], [[238, 310], [236, 396], [240, 470], [224, 510], [200, 494]]], bell = whole2([[256, 76], [180, 90], [122, 156], [112, 236], [148, 300], [256, 320]]);
      return {
        plate: bi(swayed(skin("M138 150C100 92 48 62 4 78C-6 130 12 190 60 216C92 230 118 222 134 200Z", fin, 2.2) + l("M120 158Q74 108 26 100M116 176Q70 146 18 142M118 194Q82 186 40 186", I, 1.4, 0.55), 140, 184, 8, 3)) + skin("M130 280C80 330 56 380 52 410Q82 396 112 446Q142 420 184 476Q214 446 238 486Q256 470 274 486Q298 446 328 476Q370 420 400 446Q430 396 460 410C456 380 432 330 382 280Z", fin, 1.6) + arms(limbs, 34, 9) + sigil(256, 86, 1.1) + flesh(bell, { shine: [184, 134, 48, 19, -38] }) + mark(256, 144, 0.9) + face2(256, 212, 50, 30, [256, 268, 1.15]) + detail(256, 304, 0.8),
        points: onArms(limbs, [0.62, 0.55, 0.6, 0.5])
      };
    },
    "Casper": () => {
      const limbs = [[[142, 286], [74, 296], [20, 258], [-10, 268]], [[160, 304], [96, 356], [44, 366], [10, 404]], [[190, 316], [152, 392], [98, 430], [90, 486]], [[228, 322], [216, 404], [176, 450], [186, 516]]], ghost = whole2([[256, 70], [172, 84], [112, 158], [106, 246], [150, 312], [256, 332]]);
      return {
        plate: g(arms(limbs.map((q) => q.map(([x, y]) => [x - 6, y + 14])), 60, 22, { plain: true }), "", 0.34) + arms(limbs, 46, 12, { fill: body }) + sigil(256, 80, 1.05) + flesh(ghost, { shine: [174, 136, 52, 21, -40] }) + inside(p("M60 60H452V350H60Z", F, N, 0, V ? 0.05 : 0.26) + p("M96 250Q176 330 256 300T420 250V360H96Z", F, N, 0, 0.16)) + mark(256, 138, 0.9) + face2(256, 214, 54, 31, [256, 274, 1.1]) + detail(332, 280, 0.9, -30),
        points: onArms(limbs, [0.7, 0.66, 0.62, 0.6])
      };
    },
    "Bobtail Squid": () => {
      const bun = whole2([[256, 118], [172, 130], [112, 196], [106, 286], [156, 356], [256, 376]]), stubs = [[[164, 346], [132, 392], [96, 400]], [[190, 358], [168, 414], [138, 440]], [[216, 366], [206, 424], [186, 462]], [[242, 370], [242, 430], [234, 470]]];
      return {
        plate: p("M0 462Q128 440 256 458T512 452V512H0Z", D, I, 1.4, 0.8) + bi(swayed(skin("M118 190C74 160 30 170 14 214C6 262 40 300 88 296C108 290 116 270 114 250Z", fin, 2.2) + l("M106 210Q62 190 30 210M106 236Q62 232 26 244M108 262Q72 272 50 280", I, 1.4, 0.5), 116, 240, 8, 2.2)) + arms(stubs, 38, 15) + sigil(256, 126, 1) + flesh(bun, { shine: [176, 172, 46, 18, -38] }) + inside(rep(34, (i) => c(116 + i * 83 % 284, 126 + i * 47 % 220, 2.4 + i % 4 * 1.4, i % 3 ? F : A, N, 0, 0.78))) + mark(256, 172, 0.8) + face2(256, 246, 66, 34, [256, 310, 1.1]) + detail(256, 352, 0.9),
        points: [[30, 216], [26, 264], [104, 396], [150, 430], [362, 430], [408, 396], [486, 264], [482, 216]]
      };
    },
    "Firefly Squid": () => {
      const limbs = [[[206, 330], [140, 366], [84, 440], [40, 452]], [[218, 338], [170, 404], [128, 470], [96, 510]], [[234, 342], [208, 420], [184, 486], [170, 540]], [[248, 344], [240, 430], [232, 500], [228, 550]]], mantle = whole2([[256, 10], [214, 46], [186, 130], [184, 220], [214, 262], [256, 270]]), head = whole2([[256, 238], [206, 248], [178, 294], [204, 344], [256, 356]]);
      return {
        plate: bi(swayed(skin("M206 60C160 50 110 74 84 124C104 176 150 196 192 186Z", fin, 2) + l("M198 84Q144 84 104 120M196 114Q148 120 118 138M194 146Q160 156 138 160", I, 1.3, 0.5), 200, 120, 7, 2.4)) + arms(limbs, 28, 7) + bi(lamp2(40, 452, 10, A)) + sigil(256, 30, 0.75) + flesh(mantle, { shine: [222, 90, 24, 11, -56] }) + inside(rep(30, (i) => c(190 + i * 53 % 134, 40 + i * 37 % 210, 3 + i % 3, i % 4 ? F : A, N, 0, 0.85))) + flesh(head, { part: "head", shine: false }) + face2(256, 290, 46, 26, [256, 334, 0.9]) + mark(256, 120, 0.6) + detail(256, 214, 0.8),
        points: [[40, 452], [112, 402], [156, 424], [210, 430], [302, 430], [356, 424], [400, 402], [472, 452]]
      };
    },
    "Glass Squid": () => {
      add(rad("pane", [[C, 0.1], [C, 0.16, 58], [F, 0.36, 88], [F, 0.8]], 48, 46, 54));
      const balloon = whole2([[256, 214], [176, 226], [104, 296], [100, 392], [168, 470], [256, 490]]), head = whole2([[256, 118], [204, 130], [180, 176], [204, 222], [256, 234]]), crest = [[[214, 144], [170, 112], [142, 58], [102, 40]], [[232, 132], [206, 82], [204, 28], [176, -6]], [[248, 128], [242, 74], [250, 24], [238, -10]]];
      return {
        plate: arms(crest, 24, 6) + tr(256, 494, swayed(skin("M-20 -10C-48 -6 -62 12 -58 32C-34 36 -10 26 0 10C10 26 34 36 58 32C62 12 48 -6 20 -10Z", fin, 1.8), 0, 0, 6, 2.6)) + p("M256 236C214 270 214 360 240 440Q256 462 272 440C298 360 298 270 256 236Z", A, N, 0, 0.55) + p("M256 262C236 290 238 350 250 400Q256 412 262 400C274 350 276 290 256 262Z", F, N, 0, 0.75) + bi(l("M246 300Q180 320 140 380M250 340Q200 380 176 440", F, 2, 0.4)) + p(through2(balloon), u("pane"), F, 2.6) + l("M128 306Q104 356 126 416", "#ffffff", 7, 0.55) + l("M356 260Q392 290 398 330", "#ffffff", 4, 0.4) + inside("") + bi(rep(5, (i) => c(124 + i * 24, 300 + i * 59 % 150, 5, D, N, 0, 0.7))) + sigil(256, 122, 0.7) + flesh(head, { shine: [220, 148, 20, 9, -36] }) + bi(c(182, 178, 34, gloss, I, 2)) + pair(256, 178, 74, 27, "stalk") + lip(256, 206, 0.9) + detail(256, 450, 1) + mark(256, 156, 0.45),
        points: [[108, 44], [182, 8], [104, 330], [140, 442], [372, 442], [408, 330], [330, 8], [404, 44]]
      };
    },
    "Strawberry Squid": () => {
      const limbs = [[[178, 344], [122, 392], [84, 456], [46, 474]], [[204, 356], [166, 426], [134, 480], [108, 526]], [[232, 362], [212, 440], [190, 500], [184, 550]], [[250, 364], [250, 440], [244, 510], [246, 550]]], berry = whole2([[256, 6], [196, 26], [142, 98], [138, 180], [180, 240], [256, 258]]), head = whole2([[256, 222], [180, 232], [128, 292], [166, 354], [256, 370]]);
      return {
        plate: bi(swayed(skin("M172 60C132 24 92 24 66 54C74 96 112 116 150 112Z", fin, 2) + l("M160 76Q124 52 92 58M154 94Q126 88 100 84", I, 1.2, 0.5), 166, 88, 8, 2.6)) + arms(limbs, 32, 8) + sigil(256, 18, 0.8) + flesh(berry, { shine: [196, 80, 40, 16, -40] }) + inside(rep(26, (i) => {
          const x = 150 + i * 59 % 214, y = 26 + i * 41 % 212;
          return e(x, y, 5, 7, K, N, 0, 0.5) + e(x, y - 1, 3.4, 5, i % 3 ? F : A);
        })) + flesh(head, { part: "head", shine: false }) + c(194, 296, 56, gloss, I, 2.4) + eye(194, 296, 43, 1, "round") + eye(312, 300, 21, -1, "round") + cheek(318, 334, 14) + lip(268, 340, 1.1) + mark(256, 132, 0.6) + detail(340, 262, 0.7, 30),
        points: onArms(limbs, [0.7, 0.62, 0.55, 0.5])
      };
    },
    "Vampire Squid": () => {
      const edge = [[22, 470], [92, 512], [170, 530], [256, 536]], cloak = "M158 214C96 268 44 372 22 470Q64 452 92 512Q134 470 170 530Q212 484 256 536Q300 484 342 530Q378 470 420 512Q448 452 490 470C468 372 416 268 354 214Z", head = whole2([[256, 46], [190, 60], [136, 122], [132, 196], [178, 252], [256, 268]]);
      return {
        plate: bi(swayed(skin("M164 88C128 32 80 4 34 12C28 62 52 108 100 128C122 134 140 128 150 116Z", fin, 2.2) + l("M148 92Q110 48 58 34M142 106Q100 82 50 70", I, 1.4, 0.5), 156, 104, 9, 2.6)) + swayed(skin(cloak, tail, 2.4) + p("M196 260C160 330 130 420 116 490Q142 462 174 512Q212 470 256 516Q300 470 338 512Q370 462 396 490C382 420 352 330 316 260Z", A, N, 0, 0.3) + edge.slice(0, 4).map(([x, y], i) => {
          const t = taper2([[210 + i * 14, 236], [(210 + i * 14 + x) / 2 - 10 + i * 4, (236 + y) / 2 - 10], [x, y - 6]], 18, 5), hooks = rep(7, (k) => {
            const [hx, hy] = t.spot(0.28 + k * 0.1);
            return l("M" + round(hx) + " " + round(hy) + "l-11 9M" + round(hx) + " " + round(hy) + "l11 5", F, 2.6, 0.8);
          });
          return skin(t.outline, body, 1.4) + hooks;
        }).join("") + flip(edge.slice(0, 3).map(([x, y], i) => {
          const t = taper2([[210 + i * 14, 236], [(210 + i * 14 + x) / 2 - 10 + i * 4, (236 + y) / 2 - 10], [x, y - 6]], 18, 5), hooks = rep(7, (k) => {
            const [hx, hy] = t.spot(0.28 + k * 0.1);
            return l("M" + round(hx) + " " + round(hy) + "l-11 9M" + round(hx) + " " + round(hy) + "l11 5", F, 2.6, 0.8);
          });
          return skin(t.outline, body, 1.4) + hooks;
        }).join("")), 256, 220, 1.2, 6) + sigil(256, 58, 1.05) + flesh(head, { shine: [196, 104, 40, 16, -38] }) + mark(256, 112, 0.8) + bi(light(200, 178, 60)) + pair(256, 178, 56, 31, "kraken", -4) + lip(256, 230, 1.1) + detail(256, 254, 0.7),
        points: [[24, 462], [94, 502], [170, 520], [116, 300], [396, 300], [342, 520], [418, 502], [488, 462]]
      };
    },
    "Telescope Octopus": () => {
      const limbs = [[[176, 262], [120, 330], [96, 430], [62, 520]], [[198, 274], [160, 356], [146, 450], [124, 536]], [[222, 282], [202, 370], [196, 460], [186, 540]], [[244, 286], [240, 380], [238, 470], [234, 540]]], pod = whole2([[256, 74], [204, 86], [170, 144], [168, 214], [204, 268], [256, 280]]);
      add(rad("mist", [[C, 0.1], [C, 0.3, 70], [F, 0.55]], 50, 40, 60));
      return {
        plate: p("M178 252C110 340 80 440 60 500Q100 470 128 516Q160 476 190 520Q222 482 256 520Q290 482 322 520Q352 476 384 516Q412 470 452 500C432 440 402 340 334 252Z", u("mist"), I, 1.4) + arms(limbs, 22, 8) + sigil(256, 82, 0.85) + flesh(pod, { shine: [212, 122, 28, 13, -38] }) + p("M256 96C232 120 232 180 256 208C280 180 280 120 256 96Z", A, N, 0, 0.3) + bi(tr(176, 182, swayed(skin("M24 -26C-10 -34 -52 -36 -84 -30V30C-52 36 -10 34 24 26Z", gloss, 2) + l("M-20 -32V32M-46 -34V34", I, 1.6, 0.5) + e(-84, 0, 13, 31, K, F, 2.6), 0, 0, 3, 5))) + mark(256, 128, 0.6) + bi("") + eye(92, 182, 22, 1, "round") + eye(420, 182, 22, -1, "round") + lip(256, 232, 1.2) + bi(cheek(206, 216, 12)) + detail(256, 262, 0.7),
        points: onArms(limbs, [0.7, 0.6, 0.7, 0.6])
      };
    },
    "Colossal Squid": () => {
      const limbs = [[[188, 340], [120, 372], [70, 440], [24, 462]], [[204, 352], [150, 420], [110, 490], [76, 540]], [[226, 360], [196, 440], [176, 510], [160, 560]], [[246, 362], [238, 450], [232, 520], [228, 560]]], spear = whole2([[256, -30], [196, 22], [160, 110], [162, 206], [202, 252], [256, 262]]), head = whole2([[256, 226], [186, 238], [142, 296], [180, 356], [256, 372]]);
      const lash = taper2([[182, 330], [94, 300], [34, 330], [10, 262], [38, 190]], 26, 14, { steps: 14 });
      return {
        plate: bi(swayed(skin("M186 34C120 60 46 110 16 170C60 206 124 222 172 210Z", fin, 2.2) + l("M178 70Q100 104 46 164M170 110Q110 136 76 176M166 150Q128 168 108 190", I, 1.4, 0.5), 180, 130, 4, 3.6)) + bi(swayed(skin(lash.outline, tail, 1.8) + skin("M22 206C2 168 14 118 50 92C76 122 78 170 54 208Z", tail, 2) + rep(5, (i) => p("M" + (28 + i % 2 * 26) + " " + (190 - i * 18) + "q-10 -8 -4 -20q14 2 10 18Z", F, K, 1.2)), 182, 330, 3, 5.4)) + arms(limbs, 38, 12) + bi(limbs.slice(0, 3).map((q) => {
          const t = taper2(q, 4, 2);
          return rep(4, (k) => {
            const [x, y] = t.spot(0.34 + k * 0.16);
            return p("M" + round(x - 8) + " " + round(y - 2) + "q-8 -14 2 -22q12 6 10 22Z", F, K, 1.2);
          });
        }).join("")) + sigil(256, 10, 0.8) + flesh(spear, { shine: [208, 80, 34, 14, -58] }) + flesh(head, { part: "head", shine: false }) + pair(256, 296, 64, 37, "kraken", 4) + lip(256, 348, 1.1) + mark(256, 128, 0.8) + detail(256, 214, 0.9),
        points: [[24, 162], [50, 104], [60, 446], [122, 466], [390, 466], [452, 446], [462, 104], [488, 162]]
      };
    },
    "Bigfin Squid": () => {
      const limbs = [34, 82, 130, 176, 222].map((x, i) => [[230 + i * 5, 232], [(230 + x) / 2, 226 - (4 - i) * 5], [x + 6, 230 - (4 - i) * 7], [x, 262 - (4 - i) * 5], [x - 4, 380], [x + 2, 540]]), pod = whole2([[256, 28], [204, 44], [176, 104], [180, 178], [214, 226], [256, 238]]);
      return {
        plate: bi(swayed(skin("M200 46C140 -10 60 -6 6 46C16 116 80 158 150 152C176 148 186 132 184 112Z", fin, 2.2) + l("M190 66Q116 18 36 50M186 88Q116 62 40 84M184 110Q130 108 80 120", I, 1.4, 0.5), 192, 96, 6, 3.2)) + bi(limbs.map((q, i) => {
          const t = taper2(q, 13, 3.4, { steps: 14 });
          return swayed(skin(t.outline, tail, 1.4) + c(q[2][0], q[2][1], 6, F, K, 1.2), q[0][0], q[0][1], 0.9, 6 + i * 0.4, i * 0.6);
        }).join("")) + sigil(256, 40, 0.85) + flesh(pod, { shine: [214, 84, 30, 13, -40] }) + mark(256, 90, 0.65) + face2(256, 142, 40, 26, [256, 194, 1]) + detail(256, 220, 0.7),
        points: [[32, 330], [80, 430], [128, 350], [174, 450], [338, 450], [384, 350], [432, 430], [480, 330]]
      };
    },
    "Ammonite": () => {
      const [x, y] = [294, 222], limbs = [[[118, 366], [66, 374], [24, 344], [-8, 372]], [[128, 392], [74, 420], [38, 456], [4, 460]], [[152, 408], [110, 456], [96, 508], [70, 530]], [[182, 414], [164, 464], [168, 512], [150, 540]]], rim = arc2(x, y, 196, 188, 128, 468, 26);
      return {
        plate: field(through2(rim), x, y, 1.6, 1.52, "shell") + inside(rep(34, (i) => {
          const q = i * 10.6 * Math.PI / 180;
          return l("M" + round(x + 92 * Math.cos(q)) + " " + round(y + 90 * Math.sin(q)) + "Q" + round(x + 148 * Math.cos(q + 0.16)) + " " + round(y + 144 * Math.sin(q + 0.16)) + " " + round(x + 206 * Math.cos(q)) + " " + round(y + 198 * Math.sin(q)), D, 7, 0.5);
        }) + rep(22, (i) => {
          const q = i * 16.4 * Math.PI / 180;
          return l("M" + round(x + 46 * Math.cos(q)) + " " + round(y + 46 * Math.sin(q)) + "L" + round(x + 84 * Math.cos(q + 0.1)) + " " + round(y + 82 * Math.sin(q + 0.1)), D, 5, 0.5);
        }), "shell") + l(through2(coil2(x, y, 96, 12, 1.9, 120, 34), false), K, 9, 0.7) + l(through2(coil2(x, y, 96, 12, 1.9, 120, 34), false), I, 2.6) + trim(through2(arc2(x, y, 172, 166, 170, 420, 14), false), B) + glimmer(228, 86, 60, 17, -26) + limbs.map((q, i) => arm(q, 32, 8, { j: i })).join("") + sigil(158, 262, 0.8, -20) + flesh([[164, 258], [108, 276], [82, 330], [98, 392], [156, 424], [214, 416], [246, 364], [236, 296]], { shine: [130, 298, 26, 11, -38] }) + mark(182, 300, 0.5, -8) + face2(158, 342, 38, 23, [154, 388, 0.9]) + detail(216, 382, 0.7),
        points: [...limbs.map((q, i) => taper2(q, 4, 2).spot([0.7, 0.7, 0.6, 0.6][i]).map(round)), [210, 70], [330, 40], [460, 140], [440, 350]]
      };
    }
  };
};
var swayedOn = (kit, b, i) => kit.moving(b, kit.sway([212, 206, 216, 236][i], [236, 250, 262, 268][i], 2.2, [5.2, 7.2, 6.7, 6.2][i], [0, 0.8, 1.7, 2.5][i]));

// art/species/jellies.js
var jellies = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, loop, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glow, glimmer, add, rad, u, limb, illuminated, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, eye, lip, pair, pi } = kit;
  const { flesh, inside, fins, swayed, arm, arms, cheek, face: face2, rep8 } = parts(kit);
  const lamp2 = (x, y, r2, f = F) => light(x, y, round(r2 * 3)) + c(x, y, r2, a2 ? f : I);
  const threads = (n, at, reach2, { w = 3, wave = 26, color } = {}) => {
    const spots = [], out = rep(n, (i) => {
      const [x, y] = at(i / (n - 1)), s = wave * Math.sin(i * 2.1), t = wave * Math.cos(i * 1.7), end = y + reach2 * (0.8 + 0.2 * Math.cos(i * 2.6)), h = end - y, d = "M" + round(x) + " " + round(y) + "C" + round(x + s) + " " + round(y + h * 0.34) + " " + round(x - s) + " " + round(y + h * 0.66) + " " + round(x + t) + " " + round(end);
      const j = Math.floor(i * 8 / n), first = Math.floor(i * 8 / n) !== Math.floor((i - 1) * 8 / n) || i === 0, k = first ? j : void 0;
      if (first) {
        const q = 0.5 + j * 37 % 40 / 100, r2 = 1 - q;
        spots[j] = [r2 ** 3 * x + 3 * r2 * r2 * q * (x + s) + 3 * r2 * q * q * (x - s) + q ** 3 * (x + t), r2 ** 3 * y + 3 * r2 * r2 * q * (y + h * 0.34) + 3 * r2 * q * q * (y + h * 0.66) + q ** 3 * end].map(round);
      }
      const b = l(d, k !== void 0 && illuminated(k) ? F : color || C, w, 0.8);
      return k !== void 0 ? limb(b, k, round(x), round(y), 2.4) : swayed(b, round(x), round(y), 2.4, 5 + i % 4 * 0.5, i % 5 * 0.8);
    });
    return { drawn: out, points: spots };
  };
  const glassy = (points, more) => g(flesh(points, more), "", 0.94);
  return {
    "Wind Sailor": () => ({
      plate: swayed(skin("M96 330C120 230 190 110 330 30C400 120 430 240 420 334Z", fin, 2.4) + l("M138 316C160 236 220 146 318 80C364 150 384 240 380 318M180 310C200 250 246 188 306 132C334 186 344 250 340 312M222 308C236 266 262 226 296 188C308 226 308 270 304 308", I, 1.6, 0.5) + trim("M108 318Q170 130 326 46", B) + glimmer(270, 110, 40, 11, -54), 256, 336, 2.4, 5) + rep(17, (i) => arm([[70 + i * 23, 366], [66 + i * 23 + i % 3 * 6, 404], [74 + i * 23 - i % 2 * 12, 432 + i % 4 * 14]], 13, 4, { plain: true, ...i % 2 ? {} : { j: void 0 } })) + flesh(whole2([[256, 316], [140, 318], [44, 346], [60, 376], [150, 392], [256, 396]]), { shine: [140, 334, 60, 7, -4] }) + trim("M60 366Q256 400 452 366", B) + sigil(322, 42, 0.7, 14) + mark(280, 190, 0.8, -6) + pair(268, 252, 44, 25, "jelly") + lip(268, 298, 1.1) + detail(256, 372, 1) + l("M-4 384Q30 374 60 384M452 384Q484 374 516 384M0 400Q40 392 76 402M436 402Q474 392 516 400", I, 2.4, 0.5),
      points: [[96, 414], [142, 428], [190, 418], [234, 440], [280, 424], [326, 436], [372, 420], [416, 428]]
    }),
    "Man o' War": () => {
      const curls = threads(11, (s) => [130 + s * 250, 280], 250, { w: 4, wave: 40 });
      return {
        plate: curls.drawn + rep(9, (i) => arm([[150 + i * 26, 276], [146 + i * 26 + i % 2 * 12, 314], [156 + i * 26 - i % 3 * 8, 340 + i % 3 * 12]], 26, 9, { fill: i % 2 ? tail : fin, plain: true })) + swayed(fins([96, 184], [448, 156], [[84, 128], [128, 92], [184, 62], [246, 44], [312, 40], [376, 56], [432, 92], [470, 134]], { dip: 0.06 }) + l("M110 126Q250 10 440 106", A, 7, 0.7), 260, 180, 1.4, 5) + flesh([[40, 250], [82, 178], [180, 122], [310, 100], [420, 120], [484, 178], [470, 234], [396, 268], [260, 290], [120, 296], [56, 282]], { shine: [186, 154, 66, 13, -16] }) + sigil(300, 104, 0.9, -6) + mark(300, 158, 0.85, -8) + pair(216, 214, 48, 27, "jelly", 0) + lip(216, 262, 1.1) + trim("M96 268Q280 300 452 232", B) + detail(370, 216, 1.1, -12),
        points: curls.points
      };
    },
    "Moon Jelly": () => {
      const dome = whole2([[256, 100], [150, 112], [58, 178], [26, 262], [74, 296], [160, 306], [256, 308]]);
      return {
        plate: rep(4, (i) => arm([[172 + i * 56, 296], [160 + i * 56 + i % 2 * 20, 350], [178 + i * 56 - i % 2 * 24, 408], [166 + i * 56, 462]], 38, 10)) + rep(43, (i) => l("M" + (40 + i * 10.3).toFixed(0) + " " + round(286 + 18 * Math.sin(i / 42 * pi)) + "q" + (i % 2 ? 4 : -4) + " 22 0 " + (38 + i % 3 * 7), C, 2.2, 0.75)) + glassy(dome, { shine: [150, 152, 64, 15, -28] }) + inside(bi(tr(200, 168, p("M-30 14C-34 -18 14 -30 30 0C16 -8 -10 -6 -14 16Q-22 28 -30 14Z", A, F, 3), -14) + tr(134, 206, p("M-26 14C-34 -14 8 -30 28 -4C12 -8 -8 -4 -10 14Q-18 24 -26 14Z", A, F, 3, 0.86), -34)) + rep(18, (i) => l("M256 130L" + round(256 + 250 * Math.cos((180 - i * 10.6) * pi / 180)) + " " + round(300 + 20 * Math.sin(i / 17 * pi)), F, 1.4, 0.24))) + sigil(256, 108, 1.1) + mark(256, 146, 0.6) + face2(256, 226, 48, 27, [256, 276, 1.05]) + detail(392, 250, 1, -20),
        points: [[60, 316], [120, 330], [172, 420], [226, 440], [288, 420], [340, 440], [392, 330], [452, 316]]
      };
    },
    "Cassiopea": () => {
      const frond = (x, y, q, k, lag) => tr(x, y, swayed(skin("M-15 10C-22 -50 -16 -104 0 -150C16 -104 22 -50 15 10Z", body, 1.8) + rep(9, (i) => c([-20, 20, -26, 26, -20, 22, -10, 12, 0][i], [-34, -52, -74, -92, -112, -128, -146, -150, -166][i], [15, 16, 18, 17, 17, 15, 15, 14, 16][i], i % 3 ? fin : A, I, 1.5)), 0, 0, 3, 4.4, lag), q, k), dish = whole2([[256, 322], [150, 326], [46, 358], [22, 402], [70, 446], [160, 470], [256, 474]]);
      return {
        plate: l("M0 470Q256 440 512 470", I, 1.6, 0.4) + frond(120, 350, -44, 0.8, 0.3) + frond(392, 350, 44, 0.8, 1) + frond(172, 340, -26, 0.96, 0.8) + frond(340, 340, 26, 0.96, 1.6) + frond(226, 334, -9, 1.12, 0) + frond(286, 334, 9, 1.12, 1.2) + flesh(dish, { shine: [140, 358, 66, 9, -10] }) + rep(15, (i) => {
          const s = i / 14;
          return tr(round(34 + s * 444), round(410 + 56 * Math.sin(s * pi)), p("M-15 -4Q0 20 15 -4Z", tail, I, 1.4));
        }) + inside(rep(9, (i) => l("M256 330L" + (30 + i * 56) + " 480", F, 4, 0.2))) + sigil(256, 336, 0.8) + mark(256, 358, 0.6) + face2(256, 396, 56, 25, [256, 442, 1.1]) + detail(376, 414, 1),
        points: [[52, 262], [112, 200], [196, 150], [214, 226], [298, 226], [316, 150], [400, 200], [460, 262]]
      };
    },
    "Box Jelly": () => {
      const cube = whole2([[256, 56], [170, 62], [128, 104], [118, 200], [122, 290], [164, 316], [256, 322]]), ribbons = [[[136, 306], [98, 340], [88, 420], [40, 470], [48, 540]], [[150, 312], [128, 372], [140, 440], [104, 500], [116, 550]], [[216, 320], [204, 384], [220, 450], [196, 520]], [[240, 320], [246, 390], [232, 460], [244, 530]]];
      return {
        plate: arms(ribbons, 14, 5) + bi(skin("M138 290C108 300 92 326 96 360C120 366 148 350 164 316Z", gloss, 2)) + glassy(cube, { shine: [168, 104, 42, 16, -30] }) + inside(l("M170 50Q150 190 176 330M342 50Q362 190 336 330", I, 2.4, 0.5) + bi(p("M196 90C180 140 184 210 204 262C216 210 214 140 196 90Z", A, N, 0, 0.26))) + sigil(256, 66, 1.1) + mark(256, 120, 0.85) + face2(256, 196, 50, 28, [256, 252, 1.1]) + bi(rep(3, (i) => c(150 + i * 17, 288 + i * 4, 6.4, K, F, 2) + c(148.5 + i * 17, 286 + i * 4, 1.8, "#ffffff"))) + detail(256, 292, 1.1),
        points: [[88, 410], [50, 470], [138, 440], [240, 440], [272, 440], [374, 440], [462, 470], [424, 410]]
      };
    },
    "Lion's Mane": () => {
      const lobes = "M256 56C150 50 58 118 36 222C30 262 52 280 78 258C92 296 132 298 146 262C164 304 214 304 226 264Q256 306 286 264C298 304 348 304 366 262C380 298 420 296 434 258C460 280 482 262 476 222C454 118 362 50 256 56Z", hair = rep(26, (i) => {
        const s = i / 25, x = 62 + s * 388, w = 22 * Math.sin(i * 2.3), h = 210 + 60 * Math.sin(s * pi);
        return swayed(l("M" + round(x) + " 240C" + round(x + w - 8) + " 320 " + round(x - w + 8) + " 380 " + round(x + (s - 0.5) * 60 + w * 0.6) + " " + round(250 + h), i % 3 === 0 ? A : i % 3 === 1 ? I : C, 9 - i % 3 * 2, i % 3 === 0 ? 0.6 : 0.72), round(x), 240, 2.6, 5 + i % 5 * 0.4, i % 6 * 0.7);
      });
      const pts = rep8((i) => [68 + i * 54, 350 + i * 47 % 90]);
      return {
        plate: hair + rep(5, (i) => arm([[150 + i * 53, 256], [138 + i * 53 + i % 2 * 24, 330], [156 + i * 53 - i % 2 * 18, 400]], 44, 12)) + field(lobes, 256, 180, 1.78, 0.98) + inside(glimmer(156, 116, 70, 20, -30) + bi(l("M250 62Q160 120 146 258M244 62Q90 130 78 254", D, 5, 0.35) + l("M252 62Q226 150 226 260", D, 5, 0.3))) + sigil(256, 68, 1.2) + mark(256, 116, 0.9) + face2(256, 188, 52, 28, [256, 240, 1.1]) + detail(376, 190, 1.1, -14),
        points: pts
      };
    },
    "Fried Egg Jelly": () => {
      const white = [[256, 214], [150, 206], [54, 226], [12, 272], [58, 306], [120, 302], [180, 326], [256, 318], [334, 330], [398, 304], [456, 308], [500, 270], [456, 228], [364, 208]], yolk = whole2([[256, 74], [176, 90], [130, 156], [134, 226], [186, 262], [256, 268]]);
      return {
        plate: rep(17, (i) => {
          const s = i / 16, x = 52 + s * 408, len = 40 + 62 * Math.sin(s * pi) + i % 3 * 22, y = 300;
          return swayed(l("M" + round(x) + " " + y + "Q" + round(x + (i % 2 ? 9 : -9)) + " " + round(y + len / 2) + " " + round(x) + " " + round(y + len), I, 4.4) + c(round(x), round(y + len), 11 + i % 3 * 2, i % 2 ? A : tail, F, 2), round(x), y, 4, 4 + i % 4 * 0.4, i % 5 * 0.6);
        }) + skin(through2(white), tail, 2) + p(through2(white), F, I, 2, V ? 0.22 : 0.84) + p("M56 290Q160 318 256 306T456 292Q400 326 334 326T180 322Q110 300 56 290Z", D, N, 0, 0.16) + flesh(yolk, { shine: [184, 120, 44, 18, -36] }) + sigil(256, 84, 1) + mark(256, 126, 0.8) + face2(256, 184, 46, 27, [256, 236, 1.05]) + detail(392, 264, 1.1) + bi(cheek(150, 250, 0)),
        points: [[52, 262], [104, 366], [182, 430], [230, 404], [282, 404], [330, 430], [408, 366], [460, 262]]
      };
    },
    "Flower Hat": () => {
      const hat = whole2([[256, 58], [160, 72], [82, 146], [62, 236], [120, 268], [256, 280]]), curl = (x, y, q, k, i) => tr(x, y, swayed(l("M0 0C-4 26 -34 34 -34 62C-34 88 0 92 4 68C6 52 -14 48 -14 62", i % 2 ? A : I, 8) + c(-14, 62, 9, i % 2 ? F : A, K, 1.4), 0, 0, 6, 3.4 + i % 4 * 0.4, i * 0.5), q, k);
      return {
        plate: threads(9, (s) => [130 + s * 252, 270], 200, { w: 3 }).drawn + rep(12, (i) => curl(66 + i * 34.5, 246 + 22 * Math.sin(i / 11 * pi), (i - 5.5) * -4, 1 + i % 3 * 0.14, i)) + glassy(hat, { shine: [156, 120, 58, 17, -34] }) + inside(rep(15, (i) => l("M256 50Q" + (54 + i * 29) + " 120 " + (30 + i * 32) + " 300", i % 2 ? D : F, i % 2 ? 5 : 3, 0.38))) + [[152, 98, 150], [360, 98, 210], [212, 62, 172], [300, 62, 188], [96, 150, 128], [416, 150, 232]].map(([x, y, q], i) => curl(x, y, q, 0.8, i)).join("") + sigil(256, 66, 0.9) + mark(256, 116, 0.8) + face2(256, 192, 50, 28, [256, 246, 1.1]) + detail(372, 214, 1, -14),
        points: [[62, 312], [120, 340], [180, 350], [234, 420], [278, 420], [332, 350], [392, 340], [450, 312]]
      };
    },
    "Comb Jelly": () => {
      const pear = whole2([[256, 52], [186, 66], [120, 150], [104, 274], [146, 378], [212, 418], [256, 410]]), row = (d, lag) => l(d, D, 13, 0.5) + ["#ffffff", A, F, C].map((f, i) => l(d, f, 10, 0.95).replace("opacity", 'stroke-dasharray="4 28" stroke-dashoffset="' + -i * 8 + '" stroke-linecap="butt" opacity').replace("/>", ">" + (kit.animated && a2 ? '<animate attributeName="stroke-dashoffset" values="' + -i * 8 + ";" + (-i * 8 - 32) + '" dur="1.8s" repeatCount="indefinite"/>' : "") + "</path>")).join("");
      return {
        plate: bi(swayed(l("M124 330C60 360 30 430 60 524", I, 4) + rep(9, (i) => l("M" + round(108 - i * 9 + (i > 5 ? (i - 5) * 13 : 0)) + " " + (342 + i * 20) + "q-22 10 -26 34", C, 2.4, 0.7)), 124, 330, 3, 5)) + glassy(pear, { shine: [172, 124, 44, 17, -52] }) + inside(p("M256 90C226 150 222 260 256 330C290 260 286 150 256 90Z", A, N, 0, 0.2) + bi(row("M206 58C136 130 108 260 158 400", 0) + row("M238 54C196 130 182 270 214 420", 0.4))) + bi(skin("M170 392C160 430 176 460 206 462C224 446 226 424 220 408Z", fin, 1.8)) + sigil(256, 62, 0.9) + mark(256, 130, 0.6) + face2(256, 222, 42, 27, [256, 276, 1]) + detail(256, 352, 1),
        points: [[62, 400], [54, 470], [128, 180], [166, 410], [346, 410], [384, 180], [458, 470], [450, 400]]
      };
    },
    "Helmet Jelly": () => {
      const cone = whole2([[256, 6], [214, 60], [156, 170], [112, 274], [128, 318], [256, 334]]), horns = [[[136, 300], [84, 338], [30, 310], [6, 220], [30, 150]], [[160, 312], [120, 380], [60, 400], [16, 370]], [[196, 320], [172, 400], [120, 450], [72, 460]], [[234, 326], [224, 410], [196, 470], [160, 510]]];
      return {
        plate: arms(horns, 19, 6) + glassy(cone, { shine: [210, 124, 40, 13, -62] }) + inside(p("M256 60C222 140 190 230 186 330H326C322 230 290 140 256 60Z", A, N, 0, 0.3) + bi(l("M256 20Q196 150 176 330M256 20Q230 160 224 334", F, 2.4, 0.4))) + rep(11, (i) => tr(round(134 + i * 24.4), round(318 + 14 * Math.sin(i / 10 * pi)), p("M-13 -6Q0 26 13 -6Z", tail, I, 1.5))) + sigil(256, 40, 0.8) + mark(256, 158, 0.7) + face2(256, 232, 46, 28, [256, 288, 1.1]) + detail(256, 108, 0.9),
        points: [[12, 230], [64, 330], [40, 392], [130, 440], [382, 440], [472, 392], [448, 330], [500, 230]]
      };
    },
    "Atolla": () => {
      const dome = whole2([[256, 96], [172, 108], [118, 160], [112, 214], [170, 244], [256, 250]]), petals = 19;
      const long = taper2([[352, 268], [404, 340], [330, 410], [420, 470], [380, 550]], 13, 4, { steps: 16 });
      return {
        plate: threads(12, (s) => [92 + s * 328, 272], 170, { w: 3.4, wave: 34 }).drawn + swayed(skin(long.outline, tail, 1.6) + trim(long.middle), 352, 268, 4, 5) + rep(petals, (i) => {
          const s = i / (petals - 1), x = 40 + s * 432, y = 226 + 58 * Math.sin(s * pi), q = (0.5 - s) * 100;
          return tr(round(x), round(y), p("M-15 -14C-17 14 -9 32 0 34C9 32 17 14 15 -14Z", tail, I, 1.6), round(q));
        }) + skin("M34 214C40 160 140 134 256 134S472 160 478 214C470 262 372 288 256 288S42 262 34 214Z", fin, 2.2) + l("M66 214C80 174 160 156 256 156S432 174 446 214C434 246 360 264 256 264S78 246 66 214Z", D, 9, 0.5) + rep(17, (i) => {
          const q = i / 17 * 2 * pi, x = 256 + 204 * Math.cos(q), y = 212 + 58 * Math.sin(q);
          return moving(lamp2(round(x), round(y), 5.4, A), kit.fade(0.15, 1, 1.6, round(i * 9.4) / 100));
        }) + flesh(dome, { shine: [176, 138, 40, 13, -32] }) + sigil(256, 104, 1) + mark(256, 134, 0.7) + face2(256, 184, 46, 25, [256, 228, 1]) + detail(256, 274, 0.8),
        points: [[62, 300], [128, 380], [182, 340], [232, 400], [290, 350], [380, 330], [380, 440], [452, 296]]
      };
    },
    "Deepstaria": () => {
      const bag = [[236, 26], [140, 44], [62, 128], [40, 252], [64, 366], [40, 450], [116, 432], [170, 482], [232, 436], [300, 492], [356, 430], [430, 462], [452, 360], [476, 240], [440, 118], [348, 42]];
      add(rad("film", [[C, 0.22], [C, 0.34, 55], [M, 0.62, 86], [D, 0.8]], 44, 30, 74));
      return {
        plate: swayed(p(through2(bag), u("film"), I, 2.6) + "", 256, 40, 1.2, 6) + g(flesh(bag, { shine: [150, 116, 56, 20, -44] }), "", 0.72) + inside(rep(52, (i) => {
          const x = 20 + i % 9 * 60 + Math.floor(i / 9) % 2 * 30, y = 96 + Math.floor(i / 9) * 74;
          return l("M" + x + " " + (y - 38) + "l30 16v34l-30 16l-30 -16v-34Z", F, 2, 0.34);
        }) + p("M100 420Q256 340 420 420Q420 500 256 500Q100 500 100 420Z", K, N, 0, 0.32)) + p("M112 404Q180 372 246 398Q316 420 400 392", N, F, 2, 0.5) + swayed(p("M226 392C214 420 222 452 246 462C268 450 276 420 266 392Z", A, F, 2, 0.8), 246, 392, 6, 3.4) + sigil(250, 40, 1) + mark(252, 118, 0.9) + face2(252, 216, 58, 31, [252, 280, 1.15]) + detail(352, 316, 1.1),
        points: [[56, 170], [46, 270], [60, 420], [170, 466], [300, 474], [426, 442], [464, 270], [444, 160]]
      };
    },
    "Phantom Jelly": () => {
      const hat = whole2([[256, 52], [146, 64], [46, 128], [14, 206], [70, 234], [160, 232], [256, 240]]);
      const veil = (x, k, lag, i) => limb(skin("M" + (x - 34) + " 214C" + (x - 70) + " 300 " + (x + 34) + " 350 " + (x - 24 * k) + " 440Q" + (x - 50 * k) + " 490 " + (x - 10) + " 540H" + (x + 52) + "Q" + (x + 6) + " 480 " + (x + 44 * k) + " 430C" + (x + 96) + " 340 " + (x - 6) + " 300 " + (x + 36) + " 214Z", i % 2 ? body : tail, 2) + trim("M" + x + " 224C" + (x - 30) + " 300 " + (x + 60) + " 350 " + (x + 4) + " 440Q" + (x - 20) + " 490 " + (x + 20) + " 530", B), [0, 2, 5, 7][i], x, 220, 2.6);
      return {
        plate: veil(120, 1, 0, 0) + veil(208, 0.7, 1, 1) + veil(300, 1, 2, 2) + veil(388, 0.8, 3, 3) + rep(13, (i) => tr(round(46 + i * 35), round(222 + 10 * Math.sin(i / 12 * pi)), p("M-18 -8Q0 24 18 -8Z", fin, I, 1.5))) + flesh(hat, { shine: [150, 104, 66, 15, -26] }) + inside(rep(9, (i) => l("M256 50L" + (-40 + i * 74) + " 260", D, 5, 0.24))) + sigil(256, 60, 1.1) + mark(256, 100, 0.85) + face2(256, 164, 56, 28, [256, 212, 1.05]) + detail(396, 176, 1, -18),
        points: [[118, 320], [90, 440], [232, 330], [216, 450], [300, 450], [318, 330], [398, 440], [408, 320]]
      };
    },
    "Firework Jelly": () => {
      add(rad("spray", [[A, 0.5], [C, 0.28, 40], [C, 0.1, 78], [F, 0.5, 97], [F, 0.1]], 50, 50, 50));
      const beam = (i) => {
        const q = i * 15 * pi / 180, r2 = i % 2 ? 176 : 206, x = (d) => round(256 + d * Math.cos(q)), y = (d) => round(250 + d * Math.sin(q));
        return l("M" + x(88) + " " + y(88) + "L" + x(r2) + " " + y(r2), i % 2 ? A : F, i % 2 ? 7 : 4, 0.85) + (i % 2 ? c(x(r2), y(r2), 9, A, F, 2) : lamp2(x(r2), y(r2), 6));
      };
      return {
        plate: rep(48, (i) => {
          const q = i * 7.5 * pi / 180;
          return swayed(l("M" + round(256 + 222 * Math.cos(q)) + " " + round(250 + 222 * Math.sin(q)) + "L" + round(256 + (240 + i % 3 * 9) * Math.cos(q + 0.07)) + " " + round(250 + (240 + i % 3 * 9) * Math.sin(q + 0.07)), C, 2.2, 0.7), 256, 250, 1, 4, i % 4);
        }) + c(256, 250, 224, u("spray"), I, 2.2) + moving(rep(24, beam), loop("rotate", "-4 256 250;4 256 250;-4 256 250", 9)) + c(256, 250, 138, N, F, 1.6, 0.4) + sigil(256, 150, 0.9) + flesh(whole2([[256, 138], [188, 152], [146, 212], [150, 292], [196, 346], [256, 360]]), { shine: [196, 188, 34, 14, -40] }) + mark(256, 188, 0.7) + face2(256, 248, 46, 28, [256, 304, 1.05]) + detail(256, 336, 0.8),
        points: rep8((i) => {
          const q = (22 + i * 45) * pi / 180;
          return [round(256 + 196 * Math.cos(q)), round(250 + 196 * Math.sin(q))];
        })
      };
    },
    "Siphonophore": () => {
      const path = coil2(262, 262, 236, 96, 1.62, -118, 60), t = taper2(path, 10, 10), n = 30;
      const beads = rep(n, (i) => {
        const s = 0.02 + i / n * 0.96, [x, y] = t.spot(s), [x2, y2] = t.spot(Math.min(s + 0.01, 1)), q = Math.atan2(y2 - y, x2 - x) * 180 / pi, k = 1.1 - s * 0.4;
        return tr(round(x), round(y), moving(l("M0 12Q" + (i % 2 ? 9 : -9) + " 34 0 " + (50 + i % 3 * 9), C, 2.2, 0.8) + (i % 2 ? skin("M-17 8C-20 -16 -8 -26 4 -24C18 -20 22 -4 16 10Z", body, 1.6) : skin("M-15 10C-20 -10 -8 -20 0 -20S20 -10 15 10Q0 18 -15 10Z", tail, 1.6)) + c(0, -4, 5, i % 3 ? F : A), sway(0, 0, 7, 3 + i % 5 * 0.3, i * 0.4)), round(q), k.toFixed(2));
      });
      return {
        plate: l(t.middle, I, 7) + l(t.middle, F, 2, 0.7) + beads + sigil(262, 176, 0.8) + flesh(whole2([[256, 168], [200, 178], [168, 226], [172, 288], [210, 328], [256, 336]]).map(([x, y]) => [x + 6, y]), { shine: [212, 208, 28, 12, -38] }) + mark(262, 206, 0.6) + face2(262, 254, 38, 25, [262, 302, 0.95]) + detail(262, 322, 0.6),
        points: rep8((i) => t.spot(0.06 + i * 0.125).map(round))
      };
    },
    "Salps": () => {
      add(rad("gel", [[C, 0.16], [C, 0.24, 60], [F, 0.5, 94], [F, 0.8]], 46, 44, 58));
      const barrel = (x, y, q, k, lag, more = "") => tr(x, y, moving(p("M-62 -44C-20 -62 40 -60 74 -38C92 -16 92 20 74 40C40 60 -20 62 -62 44C-78 20 -78 -20 -62 -44Z", u("gel"), F, 3) + e(48, 16, 17, 14, A, F, 1.6) + rep(4, (i) => l("M" + (-38 + i * 24) + " -52Q" + (-52 + i * 24) + " 0 " + (-38 + i * 24) + " 52", I, 4.4, 0.55)) + l("M-44 -36Q0 -48 44 -36", "#ffffff", 5, 0.6) + more, swim(4, -5, 4, lag)), q, k);
      const pod = [[82, 268], [104, 194], [184, 150], [300, 148], [394, 188], [426, 264], [396, 342], [304, 384], [186, 382], [104, 340]];
      return {
        plate: barrel(96, 96, -34, 0.78, 0.4) + barrel(214, 62, -8, 0.86, 1) + barrel(346, 78, 16, 0.84, 1.7) + barrel(446, 156, 58, 0.74, 2.3) + barrel(120, 440, 22, 0.74, 0.8) + barrel(250, 466, -4, 0.82, 1.4) + barrel(388, 436, -26, 0.78, 2) + g(flesh(pod, { shine: [184, 192, 60, 14, -22] }), "", 0.82) + inside(rep(5, (i) => l("M" + (152 + i * 54) + " 130Q" + (124 + i * 54) + " 266 " + (152 + i * 54) + " 400", F, 7, 0.24)) + e(356, 312, 34, 27, A, F, 2, 0.85)) + sigil(250, 156, 0.95) + mark(250, 200, 0.85) + face2(248, 262, 56, 29, [248, 322, 1.1]) + detail(140, 320, 0.9),
        points: [[70, 88], [190, 52], [334, 66], [444, 140], [402, 432], [262, 466], [128, 440], [90, 220]]
      };
    },
    "Pyrosome": () => {
      const tube = whole2([[256, 46], [190, 58], [160, 120], [146, 260], [150, 400], [186, 468], [256, 482]]);
      return {
        plate: rep(34, (i) => {
          const y = 78 + i * 11.8, s = Math.sin((y - 40) / 440 * pi) ** 0.35, x = 256 + (i % 2 ? 1 : -1) * 108 * s;
          return c(round(x), round(y), 12 + i % 3 * 2, tail, I, 1.6) + c(round(x), round(y), 4, i % 4 < 2 ? F : A);
        }) + flesh(tube, { shine: false }) + inside(rep(64, (i) => {
          const x = 158 + i * 41 % 200, y = 96 + i * 67 % 376;
          return Math.abs(x - 256) < 78 && y > 176 && y < 326 ? "" : c(x, y, 13, body, I, 1.4, 0.9) + c(x, y, 4.4, i % 3 ? F : A) + (i % 5 === 0 ? light(x, y, 26) : "");
        })) + e(256, 66, 72, 26, K, F, 3) + e(256, 70, 50, 15, M, N, 0, 0.8) + sigil(256, 34, 0.9) + mark(256, 192, 0.7) + face2(256, 248, 44, 28, [256, 304, 1.05]) + glimmer(196, 164, 14, 40, 8) + detail(256, 344, 1),
        points: [[146, 130], [138, 230], [140, 350], [176, 454], [336, 454], [372, 350], [374, 230], [366, 130]]
      };
    }
  };
};

// art/species/crusts.js
var crusts = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, add, rad, u, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, eye, lip, pair, pi, sk, canvas } = kit;
  const { flesh, inside, fins, swayed, arm, arms, onArms, cheek, profile, face: face2, rep8 } = parts(kit);
  const stalked = (x, y, sep, r2, foot = [0, 60]) => bi(skin(taper2([[x - sep + foot[0], y + foot[1]], [x - sep, y]], r2 * 0.9, r2 * 0.8, { steps: 3 }).outline, tail, 1.5) + c(x - sep, y, round(r2 * 1.42), gloss, I, 2) + glimmer(x - sep - round(r2 * 0.4), y - round(r2 * 0.8), round(r2 * 0.5), round(r2 * 0.26))) + pair(x, y, sep, r2, "stalk");
  const claw = (k = 1, lag = 0) => g(moving(skin("M10 -34C16 -66 38 -92 70 -98C76 -66 64 -34 34 -16Z", gloss, 2), sway(14, -24, 6, 2.6, lag)) + skin("M-20 6C-58 -14 -66 -70 -34 -110C-28 -84 -16 -64 4 -52L34 -26C36 -4 20 14 -2 14Z", gloss, 2) + glimmer(-36, -58, 10, 24, 10) + trim("M-28 0Q-54 -36 -38 -84", B), "scale(" + k + ")");
  const leg = (points, w = 15, lag = 0) => {
    const t = taper2(points, w, 3, { steps: 9 });
    return swayed(skin(t.outline, tail, 1.5) + trim(t.middle), points[0][0], points[0][1], 2, 4.6 + lag * 0.3, lag);
  };
  const legs = (list, w = 15) => bi(list.map((q, i) => leg(q, w, i * 0.7)).join(""));
  return {
    "Fiddler Crab": () => {
      const walk = [[[150, 330], [96, 330], [54, 362], [34, 424]], [[164, 348], [112, 362], [78, 402], [66, 462]], [[184, 362], [146, 388], [122, 432], [116, 482]], [[210, 368], [190, 402], [178, 444], [180, 490]]];
      return {
        plate: arms(walk, 22, 4) + tr(398, 268, swayed(l("M-50 40Q-10 40 -4 4", I, 21) + l("M-50 40Q-10 40 -4 4", tail, 17) + claw(0.52, 1), -50, 40, 6, 3), 24) + tr(68, 0, stalked(256, 122, 40, 23, [4, 112])) + flesh(whole2([[256, 218], [168, 214], [96, 244], [128, 320], [186, 368], [256, 380]]), { shine: [170, 246, 48, 12, -14] }) + sigil(300, 226, 0.9) + mark(290, 254, 0.8) + lip(290, 306, 1.3) + swayed(l("M158 330C96 330 70 290 86 252", I, 37) + l("M158 330C96 330 70 290 86 252", tail, 32) + skin("M96 262C36 262 -10 200 6 122C18 62 70 24 138 26C110 50 100 72 104 98C122 100 144 106 160 116L236 142C232 210 176 262 96 262Z", body, 2.4) + moving(skin("M108 118C104 74 136 26 206 10C244 40 262 92 244 140C206 152 154 146 108 118Z", body, 2.4) + rep(5, (i) => c(136 + i * 24, 126 + i * 4 - (i === 4 ? 4 : 0), 6, F, K, 1.2)), sway(112, 128, 5, 2.8)) + glimmer(50, 116, 16, 48, 18) + trim("M30 210Q0 130 74 58", B), 158, 330, 3, 3.6) + detail(330, 330, 1.1, -10),
        points: [[24, 200], [40, 90], [48, 390], [84, 412], [340, 432], [374, 412], [448, 384], [226, 40]]
      };
    },
    "Hermit Crab": () => {
      const [x, y] = [308, 196], whorl = [[196, 320], [142, 230], [170, 118], [262, 50], [376, 56], [460, 130], [480, 246], [420, 338], [300, 366]];
      const walk = [[[332, 350], [390, 372], [432, 420], [440, 470]], [[300, 366], [346, 408], [372, 452], [372, 494]], [[262, 376], [280, 420], [296, 460], [286, 500]]];
      return {
        plate: walk.map((q, i) => arm(q, 27, 5, { j: 4 + i })).join("") + field(through2(whorl), 318, 206, 1.36, 1.28, "shell") + inside(rep(9, (i) => l("M" + (150 + i * 44) + " 20Q" + (110 + i * 50) + " 200 " + (170 + i * 40) + " 400", D, 11, 0.3)), "shell") + p(through2(coil2(x + 6, y - 2, 142, 12, 2.1, 118, 40), false), N, K, 11, 0.75) + l(through2(coil2(x + 6, y - 2, 142, 12, 2.1, 118, 40), false), I, 3) + bi("") + [[176, 108, -46], [246, 46, -16], [336, 40, 10], [426, 78, 42], [482, 160, 72]].map(([a1, b1, q]) => tr(a1, b1, p("M-15 10L0 -22L15 10Z", gloss, I, 1.8), q)).join("") + glimmer(236, 96, 56, 15, -30) + e(178, 338, 108, 62, K, I, 2) + arm([[120, 368], [66, 372], [34, 350]], 34, 28, { plain: true }) + tr(40, 362, swayed(claw(0.78, 0.5), 0, 0, 5, 3.4), -34) + arm([[214, 380], [196, 426], [150, 446]], 38, 32, { plain: true }) + tr(156, 452, swayed(claw(0.96, 1.3), 0, 0, 4, 3.8), -76) + g(stalked(256, 250, 38, 21, [10, 70]), "translate(-82 4)") + flesh([[176, 296], [122, 306], [96, 346], [120, 390], [176, 402], [232, 390], [256, 346], [230, 306]], { shine: [138, 322, 24, 9, -26] }) + sigil(176, 304, 0.7) + mark(176, 326, 0.5) + lip(176, 360, 1.05) + swayed(l("M150 302C110 250 90 200 30 190M202 302C196 236 150 150 100 108", A, 3), 176, 302, 4, 4.4) + detail(390, 300, 1, -30),
        points: [[52, 288], [84, 420], [180, 80], [330, 46], [414, 430], [364, 468], [292, 470], [478, 230]]
      };
    },
    "Pompom Crab": () => {
      const walk = [[[146, 330], [88, 322], [50, 350], [28, 404]], [[156, 350], [104, 364], [74, 402], [62, 454]], [[182, 368], [142, 394], [118, 434], [112, 480]], [[212, 378], [188, 412], [176, 452], [178, 494]]];
      const pom = (lag) => moving(rep(16, (i) => {
        const q = i * 22.5 * pi / 180;
        return l("M0 0L" + round(56 * Math.cos(q)) + " " + round(56 * Math.sin(q)), i % 2 ? A : F, 9) + c(round(56 * Math.cos(q)), round(56 * Math.sin(q)), 7, i % 2 ? A : F, K, 1.2);
      }) + c(0, 0, 23, A, K, 1.6) + c(-6, -7, 7, "#ffffff", N, 0, 0.5), sway(0, 40, 13, 1.7, lag));
      return {
        plate: arms(walk, 23, 5) + bi(swayed(l("M154 320C104 316 70 280 84 214", I, 27) + l("M154 320C104 316 70 280 84 214", tail, 23) + skin("M66 222C52 196 58 168 72 160L80 186L98 160C112 174 114 204 102 224Z", gloss, 2) + tr(82, 116, pom(0)), 154, 320, 6, 2.2)) + stalked(256, 196, 42, 25, [6, 56]) + flesh(whole2([[256, 236], [180, 232], [120, 268], [122, 330], [180, 382], [256, 392]]), { shine: [174, 262, 44, 13, -18] }) + inside(rep(16, (i) => p("M" + (130 + i * 71 % 240) + " " + (250 + i * 43 % 130) + "l14 -8l14 8v16l-14 8l-14 -8Z", N, F, 3, 0.34))) + sigil(256, 240, 0.9) + mark(256, 270, 0.85) + lip(256, 322, 1.3) + detail(326, 350, 1, -16),
        points: [[34, 380], [70, 420], [120, 440], [180, 456], [332, 456], [392, 440], [442, 420], [478, 380]]
      };
    },
    "Spider Crab": () => {
      const walk = [[[196, 280], [110, 200], [50, 60], [10, 190], [-6, 330]], [[196, 296], [90, 250], [24, 180], [6, 350], [26, 500]], [[204, 316], [114, 318], [60, 300], [54, 420], [84, 530]], [[222, 330], [168, 372], [130, 390], [134, 460], [160, 540]]];
      const reach2 = taper2([[212, 266], [170, 170], [186, 60], [150, 14]], 24, 14, { steps: 9 });
      return {
        plate: arms(walk, 24, 6) + bi(swayed(skin(reach2.outline, tail, 1.7) + trim(reach2.middle) + tr(152, 20, claw(0.42), -26), 212, 266, 3, 4.6)) + rep(9, (i) => {
          const q = (-172 + i * 20.5) * pi / 180;
          return tr(round(256 + 92 * Math.cos(q)), round(284 + 100 * Math.sin(q)), p("M-11 6L0 -21L11 6Z", tail, I, 1.5), round(q * 180 / pi + 90));
        }) + stalked(256, 178, 32, 21, [8, 44]) + flesh(whole2([[256, 184], [204, 200], [160, 262], [160, 326], [200, 378], [256, 392]]), { shine: [196, 236, 30, 12, -44] }) + inside(rep(14, (i) => c(176 + i * 53 % 162, 210 + i * 41 % 160, 6 + i % 3 * 2, F, N, 0, 0.3))) + sigil(256, 200, 0.8) + mark(256, 236, 0.65) + lip(256, 302, 1.35) + detail(256, 352, 0.9),
        points: [[50, 92], [22, 230], [58, 340], [140, 420], [372, 420], [454, 340], [490, 230], [462, 92]]
      };
    },
    "Yeti Crab": () => {
      const fur = (points, w, n, len) => {
        const t = taper2(points, w, w * 0.8);
        return rep(n, (i) => {
          const s = i / (n - 1), [x, y] = t.spot(s), [x2, y2] = t.spot(Math.min(s + 0.02, 1)), q = Math.atan2(y2 - y, x2 - x);
          return [1, -1].map((side) => {
            const h = q + side * pi / 2, tip = h + 0.4 * side;
            return l("M" + round(x + w * 0.4 * Math.cos(h)) + " " + round(y + w * 0.4 * Math.sin(h)) + "Q" + round(x + (w * 0.4 + len * 0.6) * Math.cos(h)) + " " + round(y + (w * 0.4 + len * 0.6) * Math.sin(h)) + " " + round(x + (w * 0.4 + len) * Math.cos(tip)) + " " + round(y + (w * 0.4 + len) * Math.sin(tip)), i % 3 ? F : I, 3.4, 0.86);
          }).join("");
        });
      };
      const reach2 = [[166, 326], [96, 316], [58, 250], [76, 164]], walk = [[[164, 360], [104, 372], [66, 414], [50, 476]], [[190, 380], [146, 408], [122, 450], [116, 500]], [[222, 390], [200, 430], [190, 470], [196, 512]]];
      return {
        plate: bi(walk.map((q, i) => fur(q.slice(0, 3), 24, 8, 17) + leg(q, 26, i)).join("")) + bi(swayed(fur(reach2, 38, 17, 30) + skin(taper2(reach2, 40, 32).outline, tail, 1.8) + tr(78, 160, claw(0.86), 4), 166, 326, 4, 3.4)) + rep(25, (i) => {
          const q = (150 + i * 10) * pi / 180, x = 256 + 122 * Math.cos(q), y = 318 + 84 * Math.sin(q);
          return l("M" + round(x) + " " + round(y) + "l" + round(20 * Math.cos(q)) + " " + round(22 * Math.sin(q)), F, 3.4, 0.8);
        }) + stalked(256, 208, 40, 23, [6, 50]) + flesh(whole2([[256, 238], [184, 238], [130, 280], [136, 348], [190, 394], [256, 404]]), { shine: [184, 268, 40, 13, -22] }) + sigil(256, 244, 0.85) + mark(256, 276, 0.8) + lip(256, 326, 1.3) + detail(256, 376, 1),
        points: [[58, 260], [76, 120], [56, 440], [118, 470], [394, 470], [456, 440], [436, 120], [454, 260]]
      };
    },
    "Horseshoe Crab": () => {
      const helm = whole2([[256, 62], [150, 82], [62, 168], [36, 274], [58, 366, 1], [120, 322], [190, 306], [256, 304]]), spike = taper2([[256, 420], [262, 480], [250, 560]], 24, 5);
      return {
        plate: swayed(skin(spike.outline, tail, 1.8) + trim(spike.middle), 256, 420, 5, 4) + bi(rep(6, (i) => tr(168 + i * 4, 330 + i * 17, p("M8 -7L-34 4L10 8Z", gloss, I, 1.5), -12 - i * 3))) + skin(through2(whole2([[256, 288], [176, 296], [156, 340], [186, 412], [222, 444], [256, 450]])), tail, 2) + l("M256 310V440M210 316Q200 370 226 432M302 316Q312 370 286 432", I, 2, 0.55) + sigil(256, 72, 1.2) + flesh(helm, { shine: [146, 138, 62, 18, -38] }) + inside(l("M256 80V300", D, 7, 0.45) + bi(l("M196 90Q150 190 176 310", D, 7, 0.4) + l("M70 190Q60 270 84 340", F, 3, 0.35))) + trim("M60 340Q28 90 256 72T452 340", B) + bi(e(120, 206, 19, 11, K, I, 2) + e(116, 203, 6, 3, F)) + mark(256, 126, 0.9) + face2(256, 196, 50, 28, [256, 256, 1.2]) + detail(256, 392, 1),
        points: [[60, 330], [52, 230], [110, 130], [150, 380], [362, 380], [402, 130], [460, 230], [452, 330]]
      };
    },
    "Lobster": () => {
      const walk = [[[186, 286], [120, 282], [84, 318], [66, 372]], [[190, 306], [130, 322], [102, 362], [92, 416]], [[196, 322], [152, 352], [130, 394], [126, 444]]];
      return {
        plate: legs(walk, 17) + bi(swayed(l("M226 168C190 90 110 40 20 22", A, 5), 226, 168, 4, 5) + l("M240 160Q220 110 186 88M246 158Q240 108 216 70", I, 3)) + swayed(fins([224, 452], [288, 452], [[150, 480], [172, 516], [214, 532], [256, 536], [298, 532], [340, 516], [362, 480]], { fill: tail, dip: 0.12, w: 2 }) + rep(5, (i) => skin("M" + (194 + i * 7) + " " + (424 - i * 26) + "Q256 " + (450 - i * 26) + " " + (318 - i * 7) + " " + (424 - i * 26) + "L" + (322 - i * 7) + " " + (448 - i * 26) + "Q256 " + (480 - i * 26) + " " + (190 + i * 7) + " " + (448 - i * 26) + "Z", i % 2 ? gloss : tail, 1.8)), 256, 330, 2, 4.4) + bi(swayed(l("M190 240C130 240 96 220 92 176", I, 33) + l("M190 240C130 240 96 220 92 176", tail, 29) + tr(88, 178, claw(1.34, 0.4), -12), 190, 240, 3, 3.6)) + flesh(whole2([[256, 128], [208, 146], [172, 208], [176, 290], [206, 336], [256, 346]]), { shine: [208, 176, 28, 13, -44] }) + p("M244 142L256 94L268 142Z", gloss, I, 1.8) + inside(l("M170 300Q256 260 342 300M256 290V350", D, 5, 0.4)) + sigil(256, 140, 0.8) + mark(256, 170, 0.6) + face2(256, 218, 40, 25, [256, 268, 1.1]) + detail(256, 310, 0.9),
        points: [[40, 60], [72, 366], [100, 400], [168, 494], [344, 494], [412, 400], [440, 366], [472, 60]]
      };
    },
    "Cleaner Shrimp": () => {
      const spine = [[166, 236], [236, 200], [322, 208], [388, 268], [404, 350], [364, 420]], t = taper2(spine, 128, 44, { steps: 14 });
      return {
        plate: swayed(l("M96 186C70 90 160 20 330 22", F, 4) + l("M110 180C110 100 220 60 420 84", F, 4) + l("M88 206C20 160 -4 90 14 20", F, 4), 100, 190, 2.4, 5) + tr(354, 428, swayed(fins([-20, -8], [18, 14], [[-74, 24], [-66, 60], [-28, 78], [12, 74], [36, 46]], { fill: tail, dip: 0.1 }), 0, 0, 5, 3.4)) + rep(6, (i) => leg([[180 + i * 30, 292 + i * 3], [170 + i * 30, 346], [186 + i * 26, 392 + i * 5]], 13, i * 0.4)) + rep(4, (i) => skin("M" + (282 + i * 26) + " " + (290 + i * 26) + "q-18 36 4 54q24 -10 18 -50Z", fin, 1.4)) + rep(3, (i) => arm([[132, 280 + i * 6], [90 - i * 8, 320 + i * 22], [44 + i * 26, 344 + i * 34]], 12, 3)) + field(t.outline, 290, 300, 1.4, 1.2) + inside(l(t.middle, F, 26, 0.55) + l(t.middle, A, 11, 0.85) + rep(6, (i) => {
          const [x, y] = t.spot(0.3 + i * 0.13);
          return l("M" + round(x - 70 + i * 20) + " " + round(y - 74 + i * 6) + "Q" + round(x + 4) + " " + round(y) + " " + round(x - 40 - i * 6) + " " + round(y + 70), D, 4.4, 0.5);
        })) + flesh([[60, 214], [104, 156], [190, 134], [252, 176], [252, 254], [196, 300], [116, 290], [72, 256]], { part: "head", shine: [146, 164, 36, 11, -18] }) + p("M100 164L28 158L88 194Z", gloss, I, 1.8) + sigil(196, 144, 0.75, 8) + c(124, 206, 30, gloss, I, 2) + eye(124, 206, 23, 1, "round") + cheek(142, 250, 14) + lip(92, 262, 0.95, 8) + mark(206, 186, 0.55, 12) + detail(212, 250, 0.9),
        points: [[24, 60], [220, 50], [400, 82], [330, 226], [396, 310], [320, 494], [216, 392], [60, 356]]
      };
    },
    "Mantis Shrimp": () => {
      const orb = (x) => tr(x, 122, skin("M-10 92L-8 50H10L12 92Z", tail, 1.6) + e(0, 0, 47, 55, gloss, I, 2.4) + p("M-47 -12Q0 -2 47 -12V10Q0 20 -47 10Z", A, N, 0, 0.75) + glimmer(-16, -34, 17, 8), x < 256 ? -14 : 14);
      const club = (q) => swayed(l("M170 300C106 300 74 260 84 206", I, 31) + l("M170 300C106 300 74 260 84 206", tail, 26) + skin("M56 214C40 180 48 140 78 128C108 134 120 172 108 210C94 226 68 228 56 214Z", gloss, 2.4) + p("M58 168C58 142 70 130 80 128C96 132 104 148 106 168Q82 180 58 168Z", A, F, 2) + glimmer(70, 152, 6, 13, 10), 170, 300, 7, 1.8, q);
      return {
        plate: bi(swayed(skin("M212 210C160 190 110 186 74 206C100 242 156 250 206 238Z", fin, 2) + l("M200 218Q140 200 92 210", I, 1.4, 0.5) + l("M226 196C196 130 140 80 54 60M236 192C220 130 186 70 130 24", A, 4), 212, 216, 5, 4)) + rep(6, (i) => skin("M" + (146 + i * 5) + " " + (470 - i * 25) + "Q256 " + (508 - i * 25) + " " + (366 - i * 5) + " " + (470 - i * 25) + "L" + (372 - i * 5) + " " + (500 - i * 25) + "Q256 " + (540 - i * 25) + " " + (140 + i * 5) + " " + (500 - i * 25) + "Z", i % 2 ? tail : gloss, 1.8)) + bi(rep(4, (i) => leg([[156 + i * 6, 460 - i * 26], [106 + i * 6, 470 - i * 20], [84 + i * 6, 512 - i * 14]], 15, i))) + bi(club(0)) + orb(188) + orb(324) + flesh(whole2([[256, 176], [204, 190], [162, 248], [164, 320], [206, 368], [256, 378]]), { shine: [202, 222, 30, 12, -40] }) + sigil(256, 188, 0.85) + mark(256, 224, 0.75) + pair(256, 122, 68, 25, "stalk") + lip(256, 288, 1.3) + bi(cheek(200, 280, 16)) + detail(256, 336, 1),
        points: [[60, 70], [70, 150], [110, 214], [100, 480], [412, 480], [402, 214], [442, 150], [452, 70]]
      };
    },
    "Isopod": () => {
      const pill = whole2([[256, 66], [160, 88], [92, 176], [80, 300], [116, 410], [186, 468], [256, 478]]);
      return {
        plate: bi(rep(6, (i) => leg([[104 + Math.abs(i - 2) * 6, 226 + i * 40], [50 + Math.abs(i - 2) * 6, 236 + i * 44], [30 + Math.abs(i - 2) * 9, 276 + i * 42]], 20, i * 0.5)) + swayed(l("M206 92C170 30 90 0 10 30", I, 8) + l("M206 92C170 30 90 0 10 30", tail, 5) + l("M226 84Q210 40 176 20", I, 5), 206, 92, 5, 4)) + rep(5, (i) => tr(196 + i * 30, 470 + [0, 8, 12, 8, 0][i], p("M-13 -14L0 26L13 -14Z", tail, I, 1.6), (2 - i) * 9)) + flesh(pill, { shine: false }) + inside(rep(7, (i) => {
          const y = 196 + i * 40;
          return p("M40 " + (y + 4) + "Q256 " + (y + 62) + " 472 " + (y + 4) + "V" + (y + 20) + "Q256 " + (y + 78) + " 40 " + (y + 20) + "Z", D, N, 0, 0.5) + l("M40 " + (y + 2) + "Q256 " + (y + 60) + " 472 " + (y + 2), I, 2.2, 0.75);
        }) + glimmer(168, 136, 50, 20, -40) + bi(l("M100 230Q88 330 130 430", F, 7, 0.18))) + sigil(256, 78, 1.1) + mark(256, 122, 0.85) + bi(p("M140 188Q176 160 212 184Q206 222 170 226Q142 218 140 188Z", K, I, 2)) + pair(256, 194, 80, 20, "round") + lip(256, 214, 1.1) + detail(256, 330, 1.2),
        points: [[40, 34], [44, 268], [36, 354], [54, 436], [458, 436], [476, 354], [468, 268], [472, 34]]
      };
    },
    "Barnacle": () => {
      const cone = (x, y, k, lag, hot) => tr(x, y, swayed(rep(9, (i) => {
        const s = (i - 4) / 4;
        return l("M" + round(s * 26) + " -112C" + round(s * 40) + " -170 " + round(s * 92) + " -186 " + round(s * 96 + (s < 0 ? -10 : 10)) + " " + round(-150 - 34 * (1 - Math.abs(s))), i % 2 ? A : F, 6) + rep(3, (k2) => l("M" + round(s * (40 + k2 * 18)) + " " + (-146 - k2 * 11) + "l" + round(s * 6 - 7) + " -13", i % 2 ? A : F, 2.4, 0.8));
      }), 0, -110, 6, 2.4, lag) + p("M-46 -112Q0 -138 46 -112Q0 -92 -46 -112Z", K, I, 2) + skin("M-50 -110C-70 -60 -98 -16 -112 26Q0 62 112 26C98 -16 70 -60 50 -110L28 -96L0 -108L-28 -96Z", hot ? body : tail, 2.2) + l("M-28 -96Q-40 -30 -52 40M28 -96Q40 -30 52 40M0 -108V46", I, 1.8, 0.5), 0, k);
      return {
        plate: p("M-10 452Q130 410 256 430T522 446V530H-10Z", D, I, 1.8) + cone(100, 420, 0.72, 0.6) + cone(424, 424, 0.68, 1.4) + cone(196, 470, 0.5, 2) + cone(330, 480, 0.46, 0.3) + canvas("M191 228L103 421Q262 470 421 421L333 228Z") + g(cone(262, 384, 1.42, 0, true)) + trim("M124 396Q262 446 400 396", B) + glimmer(172, 334, 16, 56, 24) + sigil(262, 238, 0.7) + mark(262, 270, 0.7) + face2(262, 326, 52, 28, [262, 382, 1.2]) + detail(262, 418, 0.9),
        points: [[128, 172], [164, 130], [214, 116], [262, 112], [310, 116], [360, 130], [396, 172], [100, 290]]
      };
    },
    "Pram Bug": () => {
      add(rad("barrel", [[C, 0.05], [C, 0.1, 66], [F, 0.32, 92], [F, 0.7]], 50, 48, 52));
      return {
        plate: p("M150 90C240 40 380 40 440 96C500 170 500 350 440 424C380 480 240 476 150 424C92 350 92 168 150 90Z", u("barrel"), F, 2.4) + arm([[330, 330], [400, 370], [410, 440], [360, 496]], 52, 14) + rep(4, (i) => arm([[312 + i * 20, 350], [330 + i * 30, 400], [330 + i * 34, 450]], 15, 4)) + flesh([[250, 170], [320, 180], [376, 240], [380, 320], [330, 376], [260, 376]], { part: "back", shine: false }) + inside(rep(4, (i) => l("M" + (278 + i * 26) + " 160Q" + (306 + i * 26) + " 270 " + (270 + i * 26) + " 390", D, 6, 0.45)), "back") + swayed(l("M160 372C110 400 70 392 50 356", I, 27) + l("M160 372C110 400 70 392 50 356", tail, 23) + tr(48, 352, claw(0.7), -20), 160, 372, 4, 3.2) + swayed(l("M250 390C260 440 230 480 190 486", I, 25) + l("M250 390C260 440 230 480 190 486", tail, 21) + tr(186, 490, claw(0.62, 1), -70), 250, 390, 4, 3.6, 1) + sigil(206, 96, 1, -6) + flesh([[206, 84], [134, 104], [86, 176], [88, 272], [128, 356], [196, 398], [262, 384], [308, 316], [316, 216], [282, 124]], { shine: [146, 136, 44, 17, -42] }) + bi("") + inside(p("M190 60C220 150 220 260 190 420", N, D, 6, 0.4)) + mark(202, 150, 0.85) + face2(196, 236, 60, 36, [194, 314, 1.1]) + p("M150 90C92 168 92 350 150 424", N, F, 9, 0.28) + l("M172 74C230 46 330 40 400 66", "#ffffff", 6, 0.5) + l("M462 150Q486 240 468 330", "#ffffff", 5, 0.4) + detail(256, 356, 1),
        points: [[40, 312], [150, 480], [300, 440], [372, 460], [440, 420], [480, 250], [430, 100], [110, 120]]
      };
    },
    "Sea Spider": () => {
      const walk = [[[214, 226], [140, 160], [96, 30], [40, 90], [-10, 200]], [[204, 250], [110, 226], [46, 130], [10, 250], [-6, 380]], [[206, 280], [110, 292], [50, 236], [30, 380], [50, 520]], [[218, 306], [150, 350], [104, 340], [104, 440], [140, 530]]];
      return {
        plate: arms(walk, 19, 5, { steps: 14 }) + bi(walk.map((q) => q.slice(1, 4).map(([x, y]) => c(x, y, 6, F, K, 1.4)).join("")).join("")) + skin("M236 326C230 370 240 410 256 428C272 410 282 370 276 326Z", tail, 2) + l("M242 356H270M244 376H268M248 396H264", I, 1.8, 0.55) + sigil(256, 178, 0.9) + flesh(whole2([[256, 170], [206, 182], [172, 234], [182, 300], [218, 338], [256, 344]]), { shine: [212, 214, 26, 12, -40] }) + mark(256, 208, 0.55) + face2(256, 252, 38, 26, [256, 304, 1.05]) + detail(256, 332, 0.5),
        points: [[96, 52], [44, 146], [48, 250], [104, 356], [408, 356], [464, 250], [468, 146], [416, 52]]
      };
    },
    "Sea Skater": () => {
      const long = [[[210, 246], [120, 180], [36, 228], [-30, 330]], [[216, 286], [130, 300], [70, 368], [16, 474]]], ripple = (x, y, w) => rep(3, (i) => moving(e(x, y, w * (1 - i * 0.28), w * 0.24 * (1 - i * 0.28), N, F, 2.2, 0.5 + i * 0.16), kit.fade(0.3, 1, 3, i * 0.7)));
      return {
        plate: p("M0 372Q120 356 256 368T512 364V512H0Z", M, I, 1.6, 0.4) + ripple(46, 470, 74) + ripple(466, 470, 74) + ripple(34, 340, 52) + ripple(478, 340, 52) + ripple(200, 398, 34) + ripple(312, 398, 34) + bi(long.map((q, i) => {
          const t = taper2(q, 13, 5, { steps: 12 });
          return swayed(skin(t.outline, tail, 1.6) + rep(12, (k) => {
            const [x, y] = t.spot(0.4 + k * 0.045);
            return l("M" + round(x) + " " + round(y) + "l-9 8", I, 1.6, 0.6);
          }), q[0][0], q[0][1], 1.6, 3.6, i);
        }).join("") + arm([[222, 306], [186, 336], [198, 392]], 17, 8) + swayed(l("M228 170C200 120 160 96 116 92", I, 5) + c(114, 92, 5, F), 228, 170, 6, 3)) + sigil(256, 150, 0.85) + flesh(whole2([[256, 140], [208, 156], [190, 214], [202, 288], [228, 350], [256, 366]]), { shine: [220, 182, 20, 13, -44] }) + inside(rep(3, (i) => l("M180 " + (300 + i * 20) + "Q256 " + (322 + i * 20) + " 332 " + (300 + i * 20), D, 4, 0.45))) + mark(256, 178, 0.5) + face2(256, 224, 36, 26, [256, 276, 1.05]) + detail(256, 308, 0.6),
        points: [[60, 200], [100, 330], [40, 440], [198, 390], [314, 390], [472, 440], [412, 330], [452, 200]]
      };
    },
    "Amphipod": () => {
      const hunch = [[58, 268], [96, 168], [200, 98], [326, 104], [428, 184], [460, 300], [420, 408], [336, 452], [352, 380], [342, 300], [286, 258], [206, 272], [142, 316], [84, 314]];
      return {
        plate: rep(7, (i) => leg([[176 + i * 28, 290 + Math.abs(i - 3) * 4], [160 + i * 30, 348], [180 + i * 28, 404 + i % 2 * 18]], 17, i * 0.4)) + rep(4, (i) => tr(372 - i * 20, 420 + i * 14, p("M0 -8Q-30 20 -52 22Q-26 -2 -6 -20Z", fin, I, 1.5), -20 + i * 12)) + rep(6, (i) => {
          const q = (-150 + i * 27) * pi / 180;
          return tr(round(262 + 186 * Math.cos(q)), round(292 + 190 * Math.sin(q)), p("M-13 6L2 -24L15 8Z", gloss, I, 1.7), round(q * 180 / pi + 96));
        }) + flesh(hunch, { shine: [190, 138, 60, 15, -24] }) + inside(rep(7, (i) => {
          const q = (-168 + i * 25) * pi / 180;
          return l("M" + round(262 + 60 * Math.cos(q)) + " " + round(300 + 60 * Math.sin(q)) + "Q" + round(262 + 150 * Math.cos(q - 0.14)) + " " + round(294 + 150 * Math.sin(q - 0.14)) + " " + round(262 + 230 * Math.cos(q)) + " " + round(292 + 230 * Math.sin(q)), D, 6, 0.5);
        })) + swayed(l("M86 236C40 200 14 140 30 70M78 252C30 250 0 220 -14 170", I, 6) + l("M100 306C70 344 30 360 -4 352", I, 5), 86, 250, 5, 3.8) + sigil(148, 130, 0.85, -32) + profile([126, 236, 27, 0], [92, 288, 0.95, 14]) + mark(262, 160, 0.8, 4) + detail(392, 250, 1.1, 60),
        points: [[26, 90], [160, 96], [262, 80], [370, 110], [452, 220], [452, 350], [240, 404], [180, 404]]
      };
    },
    "Trilobite": () => {
      const ribs = 9, crown = whole2([[256, 54], [160, 66], [78, 132], [52, 232, 1], [140, 210], [200, 206], [256, 208]]), slab = whole2([[256, 180], [140, 190], [104, 260], [118, 360], [170, 440], [256, 474]]);
      return {
        plate: bi(swayed(l("M176 84C130 30 70 14 4 30", I, 5), 176, 84, 5, 4) + rep(ribs, (i) => {
          const y = 222 + i * 26, w = 150 - i * i * 0.9 - i * 5;
          return p("M" + (256 - w + 34) + " " + (y - 12) + "L" + (256 - w - 34) + " " + (y + 14 + i * 2) + "L" + (256 - w + 38) + " " + (y + 14) + "Z", tail, I, 1.6);
        }) + skin("M84 176C40 220 34 300 46 372C64 320 84 268 116 216Z", gloss, 2)) + flesh(slab, { shine: false }) + inside(rep(ribs, (i) => l("M60 " + (232 + i * 26) + "Q170 " + (210 + i * 26) + " 214 " + (228 + i * 26) + "Q256 " + (214 + i * 26) + " 298 " + (228 + i * 26) + "Q342 " + (210 + i * 26) + " 452 " + (232 + i * 26), D, 7, 0.6) + l("M60 " + (226 + i * 26) + "Q170 " + (204 + i * 26) + " 214 " + (222 + i * 26) + "Q256 " + (208 + i * 26) + " 298 " + (222 + i * 26) + "Q342 " + (204 + i * 26) + " 452 " + (226 + i * 26), I, 2, 0.7)) + bi(l("M212 200Q206 340 236 470", K, 5, 0.4))) + flesh(crown, { part: "crest", shine: [150, 104, 48, 14, -32] }) + sigil(256, 64, 1) + mark(256, 98, 0.75) + bi(p("M120 164Q152 128 190 146Q196 176 164 188Q128 188 120 164Z", K, I, 2.4)) + pair(256, 160, 98, 22, "round") + lip(256, 178, 1.3) + detail(256, 330, 1.2),
        points: [[44, 350], [56, 262], [92, 330], [150, 430], [362, 430], [420, 330], [456, 262], [468, 350]]
      };
    },
    "Anomalocaris": () => {
      const lobe = (i) => {
        const y = 232 + i * 27, w = 178 - i * i * 1.6;
        return swayed(skin("M" + (214 + i * 2) + " " + (y - 14) + "C" + (256 - w * 0.7) + " " + (y - 34) + " " + (256 - w) + " " + (y - 6) + " " + (256 - w - 8) + " " + (y + 30) + "C" + (256 - w * 0.7) + " " + (y + 30) + " " + (230 - w * 0.2) + " " + (y + 26) + " " + (220 + i * 2) + " " + (y + 14) + "Z", i % 2 ? tail : fin, 1.6) + l("M" + (212 + i * 2) + " " + y + "Q" + round(256 - w * 0.7) + " " + (y - 14) + " " + round(256 - w) + " " + (y + 18), I, 1.2, 0.5), 220, y, 6, 2.6, i * 0.34);
      };
      const grab = taper2([[222, 226], [160, 276], [112, 250], [100, 184], [128, 142], [156, 158]], 46, 12, { steps: 13 });
      return {
        plate: swayed(rep(3, (i) => bi(skin("M244 470C" + (190 - i * 28) + " " + (470 + i * 4) + " " + (166 - i * 30) + " " + (500 + i * 4) + " " + (170 - i * 30) + " " + (532 + i * 2) + "C" + (206 - i * 18) + " 536 240 512 250 486Z", fin, 1.6))), 256, 470, 3, 3.6) + bi(rep(9, lobe)) + flesh(whole2([[256, 190], [204, 210], [186, 300], [204, 420], [236, 492], [256, 500]]), { shine: false }) + inside(rep(10, (i) => l("M180 " + (224 + i * 27) + "Q256 " + (246 + i * 27) + " 332 " + (224 + i * 27), D, 5.4, 0.5))) + bi(tr(140, 116, swayed(skin("M44 26L8 6L16 -10L56 6Z", tail, 1.6) + c(0, 0, 34, gloss, I, 2.2) + glimmer(-12, -14, 10, 6), 50, 20, 4, 3.6))) + flesh(whole2([[256, 48], [206, 60], [166, 112], [168, 178], [206, 222], [256, 230]]), { part: "face", shine: [206, 92, 28, 11, -38] }) + sigil(256, 60, 0.9) + mark(256, 104, 0.7) + pair(256, 116, 116, 23, "stalk") + e(256, 178, 27, 24, K, I, 3) + rep(8, (i) => tr(256, 178, p("M-4 -23L0 -9L4 -23Z", F), i * 45)) + lip(256, 178, 0.8) + bi(cheek(204, 170, 13)) + bi(swayed(skin(grab.outline, body, 2) + rep(9, (i) => {
          const [x, y] = grab.spot(0.12 + i * 0.1), [x2, y2] = grab.spot(0.14 + i * 0.1), q = Math.atan2(y2 - y, x2 - x) * 180 / pi;
          return tr(round(x), round(y), l("M0 " + round(-22 + i * 1.8) + "V" + round(22 - i * 1.8), D, 3.4, 0.5) + p("M-5 " + round(-20 + i * 1.6) + "L0 " + round(-38 + i * 1.6) + "L5 " + round(-20 + i * 1.6) + "Z", F, K, 1.2), round(q));
        }), 222, 226, 5, 3)) + detail(256, 330, 0.8),
        points: [[100, 180], [86, 262], [96, 340], [130, 430], [382, 430], [416, 340], [426, 262], [412, 180]]
      };
    }
  };
};

// art/species/reef.js
var reef = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, add, rad, lin, u, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, eye, lip, pair, pi, sk, canvas } = kit;
  const { flesh, inside, fins, swayed, arm, arms, onArms, cheek, profile, face: face2, rep8 } = parts(kit);
  const lamp2 = (x, y, r2, f = F) => light(x, y, round(r2 * 3)) + c(x, y, r2, a2 ? f : I);
  const at = (q, r2, x = 256, y = 256) => [round(x + r2 * Math.cos(q * pi / 180)), round(y + r2 * Math.sin(q * pi / 180))];
  const ground = (y = 452) => p("M0 " + (y + 8) + "Q120 " + (y - 14) + " 256 " + y + "T512 " + (y - 4) + "V512H0Z", D, I, 1.6, 0.9);
  const plume = (points, len, { n = 15, w = 5, color = I, tip = F, lag = 0 } = {}) => {
    const t = taper2(points, w, 2);
    return swayed(rep(n, (i) => {
      const s = 0.1 + i / n * 0.9, [x, y] = t.spot(s), [x2, y2] = t.spot(Math.min(s + 0.02, 1)), [x1, y1] = t.spot(Math.max(s - 0.02, 0)), q = Math.atan2(y2 - y1, x2 - x1), h = len * (1 - s * 0.55);
      return [1, -1].map((side) => "M" + round(x) + " " + round(y) + "L" + round(x + h * Math.cos(q + side * 1.05)) + " " + round(y + h * Math.sin(q + side * 1.05))).join("");
    }).replace(/^(.+)$/s, (d) => l(d, color, 3.2, 0.85)) + l(t.middle, tip, w), points[0][0], points[0][1], 3, 4.6 + lag * 0.3, lag);
  };
  const starfish = (n, outer, inner, y = 256, from = -90, wide = 9) => rep2(n, (i) => {
    const q = from + i * 360 / n, h = 180 / n;
    return [at(q - wide, outer * 0.9, 256, y), at(q, outer, 256, y), at(q + wide, outer * 0.9, 256, y), at(q + h, inner, 256, y)];
  });
  const rep2 = (n, make) => Array.from({ length: n }, (_, i) => make(i)).flat();
  return {
    "Anemone": () => {
      const wave = (i) => {
        const s = (i - 8) / 8, x = 256 + s * 92;
        return arm([[x, 246 + s * s * 16], [256 + s * 150, 170 + s * s * 40], [256 + s * 196 + (i % 2 ? 14 : -10), 100 + s * s * 90 + i % 3 * 18]], 32, 20, { fill: i % 2 ? body : tail, steps: 6 }) + c(256 + s * 196 + (i % 2 ? 14 : -10), 98 + s * s * 90 + i % 3 * 18, 14, A, F, 2);
      };
      return {
        plate: [0, 16, 2, 14, 4, 12, 6, 10, 8].map(wave).join("") + ground(466) + p("M150 456Q100 470 92 486H420Q412 470 362 456Z", tail, I, 1.8) + [1, 15, 3, 13, 5, 11, 7, 9].map(wave).join("") + flesh(whole2([[256, 232], [170, 236], [146, 300], [156, 392], [138, 462], [256, 474]]), { shine: [180, 286, 12, 40, 4] }) + inside(rep(9, (i) => l("M" + (150 + i * 26.5) + " 240Q" + (166 + i * 22.5) + " 360 " + (140 + i * 29) + " 480", D, 5, 0.3))) + sigil(256, 240, 0.9) + mark(256, 280, 0.8) + face2(256, 336, 50, 28, [256, 394, 1.15]) + detail(256, 436, 1),
        points: [[74, 180], [118, 132], [168, 112], [232, 104], [280, 104], [344, 112], [394, 132], [438, 180]]
      };
    },
    "Starfish": () => {
      const shape = starfish(5, 236, 112, 272, -90, 13);
      return {
        plate: moving(flesh(shape, { shine: [232, 130, 34, 12, -62] }) + inside(rep(5, (i) => rep(9, (k) => {
          const [x, y] = at(-90 + i * 72, 96 + k * 15, 256, 272);
          return c(x, y, 8 - k * 0.5, F, N, 0, 0.75);
        }) + rep(8, (k) => {
          const [x, y] = at(-90 + i * 72 + (k % 2 ? 11 : -11), 104 + k * 13, 256, 272);
          return c(x, y, 4, F, N, 0, 0.5);
        }))) + trim(through2(starfish(5, 214, 98, 272, -90, 12)), B), sway(256, 272, 3, 6)) + sigil(256, 176, 0.8) + mark(256, 206, 0.8) + face2(256, 268, 46, 28, [256, 326, 1.15]) + detail(256, 362, 0.9),
        points: [[256, 52], [60, 204], [140, 446], [90, 226], [422, 226], [372, 446], [452, 204], [290, 100]]
      };
    },
    "Sun Star": () => {
      const shape = starfish(12, 236, 168, 260, -90, 6);
      return {
        plate: moving(flesh(shape, { shine: false }) + inside(rep(12, (i) => l("M" + at(-90 + i * 30, 104, 256, 260).join(" ") + "L" + at(-90 + i * 30, 226, 256, 260).join(" "), F, 13, 0.5) + l("M" + at(-75 + i * 30, 100, 256, 260).join(" ") + "L" + at(-75 + i * 30, 170, 256, 260).join(" "), D, 6, 0.5)) + [128, 156, 186].map((r2, k) => rep(12, (i) => {
          const [x, y] = at(-90 + i * 30 + (k % 2 ? 8 : -8), r2, 256, 260);
          return c(x, y, 6 - k, A);
        })).join("")), sway(256, 260, 4, 7)) + flesh(whole2([[256, 142], [180, 164], [142, 240], [156, 316], [206, 366], [256, 376]]), { part: "disc", shine: [198, 196, 36, 14, -40] }) + sigil(256, 156, 0.9) + mark(256, 194, 0.8) + face2(256, 256, 48, 28, [256, 314, 1.15]) + detail(256, 350, 0.9),
        points: rep8((i) => at(-60 + i * 45 + (i % 2 ? 0 : 15), 214, 256, 260))
      };
    },
    "Brittle Star": () => {
      const whip = [[-90, 1], [-18, 1], [54, -1], [126, 1], [198, -1]].map(([q, s]) => [at(q, 74, 256, 264), at(q + 16 * s, 130, 256, 264), at(q - 12 * s, 186, 256, 264), at(q + 13 * s, 238, 256, 264), at(q + 34 * s, 262, 256, 264)]);
      return {
        plate: whip.map((q, i) => {
          const t = taper2(q, 34, 6, { steps: 14 });
          return swayed(rep(15, (k) => {
            const s = 0.12 + k * 0.058, [x, y] = t.spot(s), [x2, y2] = t.spot(s + 0.02), n = Math.atan2(y2 - y, x2 - x) + pi / 2, h = 26 - k * 0.9;
            return l("M" + round(x - h * Math.cos(n)) + " " + round(y - h * Math.sin(n)) + "L" + round(x + h * Math.cos(n)) + " " + round(y + h * Math.sin(n)), I, 2.4, 0.8);
          }) + skin(t.outline, i % 2 ? tail : body, 1.8) + trim(t.middle), q[0][0], q[0][1], 5, 4 + i * 0.4, i * 0.7);
        }).join("") + flesh(starfish(5, 104, 92, 264, -90, 20), { shine: [220, 206, 32, 12, -36] }) + inside(rep(5, (i) => tr(...at(-54 + i * 72, 76, 256, 264), p("M-11 0Q0 -24 11 0Q0 12 -11 0Z", A, F, 1.6, 0.8), i * 72 + 36))) + sigil(256, 170, 0.8) + mark(256, 204, 0.6) + face2(256, 260, 40, 27, [256, 314, 1.05]) + detail(256, 346, 0.7),
        points: [whip[0][2], whip[4][2], whip[4][3], whip[3][3], whip[2][3], whip[1][3], whip[1][2], whip[0][3]].map((q) => q.map(round))
      };
    },
    "Basket Star": () => {
      const branch = (x, y, q, len, w, depth, lag) => {
        const [mx, my] = at(q + 9 * (depth % 2 ? 1 : -1), len * 0.55, x, y), [ex, ey] = at(q, len, x, y), t = taper2([[x, y], [mx, my], [ex, ey]], w, w * 0.62, { steps: 5 });
        const curl = depth ? "" : (() => {
          const s = lag % 2 ? 1 : -1, turn2 = rep2(1, () => coil2(ex + 12 * Math.cos((q + 90 * s) * pi / 180), ey + 12 * Math.sin((q + 90 * s) * pi / 180), 12, 3, s * 1.3, q - 90 * s, 12));
          return l(through2(turn2, false), F, 3.2);
        })();
        return (depth ? branch(ex, ey, q - 27, len * 0.72, w * 0.62, depth - 1, lag) + branch(ex, ey, q + 27, len * 0.72, w * 0.62, depth - 1, lag + 1) : curl) + skin(t.outline, depth > 1 ? body : tail, 1.3);
      };
      return {
        plate: rep(7, (i) => swayed(branch(...at(-90 + i * 51.4, 62, 256, 256), -90 + i * 51.4, 74, 24, 2, i), 256, 256, 1.6, 6 + i * 0.3, i)) + flesh(starfish(7, 96, 84, 256, -90, 16), { shine: [220, 200, 30, 11, -36] }) + sigil(256, 170, 0.75) + mark(256, 200, 0.6) + face2(256, 252, 38, 26, [256, 304, 1]) + detail(256, 334, 0.6),
        points: rep8((i) => at(-112 + i * 45, i % 2 ? 176 : 150))
      };
    },
    "Urchin": () => {
      const spike = (i, n, r2, w, f) => {
        const q = i * 360 / n + 3, long = r2 + i * 37 % 30;
        return swayed(p("M" + at(q - w, 92).join(" ") + "L" + at(q, long).join(" ") + "L" + at(q + w, 92).join(" ") + "Z", f, I, 1.3), 256, 256, 1.2, 3.4 + i % 5 * 0.3, i % 7 * 0.5);
      };
      return {
        plate: rep(38, (i) => spike(i, 38, 218, 4.2, tail)) + rep(30, (i) => spike(i + 0.5, 30, 178, 4.6, gloss)) + flesh(whole2([[256, 124], [174, 146], [126, 228], [140, 322], [200, 380], [256, 390]]), { shine: [190, 178, 40, 16, -40] }) + inside(rep(28, (i) => {
          const x = 146 + i * 67 % 222, y = 138 + i * 41 % 70 + (i % 4 === 0 ? 150 : 0);
          return p("M" + (x - 5) + " " + (y + 5) + "L" + x + " " + (y - 13) + "L" + (x + 5) + " " + (y + 5) + "Z", F, N, 0, 0.5);
        })) + sigil(256, 134, 0.95) + mark(256, 178, 0.8) + face2(256, 246, 52, 29, [256, 306, 1.15]) + detail(256, 346, 0.9),
        points: rep8((i) => at(-110 + i * 45, 206))
      };
    },
    "Sand Dollar": () => {
      const rim = arc2(256, 262, 206, 196, -90, 270, 37).slice(0, -1);
      return {
        plate: ground(470) + flesh(rim, { shine: [150, 130, 66, 18, -40] }) + l(through2(arc2(256, 262, 186, 177, -90, 270, 25).slice(0, -1)), I, 2, 0.6) + inside(rep(60, (i) => l("M" + at(i * 6, 188, 256, 262).join(" ") + "L" + at(i * 6, 208, 256, 262).join(" "), F, 2.4, 0.5)) + rep(5, (i) => tr(256, 176, p("M0 -8C-30 -40 -34 -88 0 -112C34 -88 30 -40 0 -8Z", F, N, 0, V ? 0.22 : 0.36) + l("M0 -8C-30 -40 -34 -88 0 -112C34 -88 30 -40 0 -8M-9 -36L-15 -42M9 -36L15 -42M-14 -58L-21 -62M14 -58L21 -62M-13 -80L-19 -86M13 -80L19 -86", F, 3, 0.9), i * 72))) + [[120, 316, 24], [392, 316, -24], [166, 412, 50], [346, 412, -50]].map(([x, y, q]) => tr(x, y, p("M-7 -26Q0 -34 7 -26V26Q0 34 -7 26Z", K, I, 1.8), q)).join("") + star(256, 176, 17) + sigil(256, 68, 0.9) + mark(256, 232, 0.6) + face2(256, 292, 56, 30, [256, 354, 1.25]) + detail(256, 408, 1.1),
        points: rep8((i) => at(-112 + i * 45, 186, 256, 262))
      };
    },
    "Sea Pig": () => {
      const foot = (x, y, lag, f = tail) => moving(skin("M" + (x - 21) + " " + (y - 40) + "C" + (x - 28) + " " + (y + 6) + " " + (x - 30) + " " + (y + 40) + " " + (x - 24) + " " + (y + 58) + "Q" + x + " " + (y + 74) + " " + (x + 24) + " " + (y + 58) + "C" + (x + 28) + " " + (y + 40) + " " + (x + 24) + " " + (y + 6) + " " + (x + 21) + " " + (y - 40) + "Z", f, 2) + l("M" + (x - 20) + " " + (y + 22) + "q20 9 40 0M" + (x - 22) + " " + (y + 40) + "q22 9 44 0", I, 1.4, 0.5), sway(x, y - 30, 4, 3, lag));
      const horn = (points, lag) => {
        const t = taper2(points, 25, 13, { steps: 7 });
        return swayed(skin(t.outline, body, 1.9) + trim(t.middle), points[0][0], points[0][1], 6, 3.8, lag);
      };
      return {
        plate: ground(456) + foot(176, 372, 0.3) + foot(280, 380, 1) + foot(382, 368, 1.6) + horn([[350, 196], [372, 130], [422, 92], [452, 44]], 0.4) + horn([[404, 224], [446, 186], [496, 172]], 1) + flesh([[60, 268], [96, 194], [190, 158], [320, 162], [420, 206], [458, 280], [430, 348], [320, 384], [180, 384], [88, 348]], { shine: [186, 196, 62, 16, -16] }) + horn([[222, 176], [218, 108], [178, 62], [172, 10]], 0) + horn([[272, 174], [290, 106], [276, 48]], 0.8) + foot(126, 370, 0.8, body) + foot(230, 388, 1.4, body) + foot(334, 382, 2, body) + rep(5, (i) => tr(66 + i * 19, 326 + i * 10, moving(p("M-9 -8Q-14 16 0 26Q14 16 9 -8Z", A, F, 1.4), sway(0, -8, 12, 1.8, i * 0.3)), 20 - i * 6)) + sigil(150, 180, 0.8, -20) + mark(306, 236, 1, 4) + face2(164, 262, 46, 28, [150, 316, 1]) + detail(372, 322, 1.2, -14),
        points: [[176, 30], [284, 66], [444, 60], [484, 176], [126, 424], [230, 440], [334, 434], [70, 300]]
      };
    },
    "Gummy Squirrel": () => ({
      plate: ground(458) + swayed(skin("M330 300C300 230 300 150 340 84C372 34 436 14 470 54C500 100 476 176 452 236C440 280 438 320 444 352Z", body, 2.4) + l("M356 290C336 220 346 140 392 82M396 300C390 230 410 150 446 86", I, 1.8, 0.5) + trim("M344 270C326 190 356 92 430 52", B) + glimmer(362, 120, 12, 42, 24), 390, 320, 3.4, 4) + rep(9, (i) => moving(skin("M" + (92 + i * 41) + " 392q-4 40 4 52q12 10 22 0q8 -12 4 -52Z", tail, 1.6), swim(0, 4, 2.4 + i % 3 * 0.3, i * 0.3))) + flesh([[36, 340], [66, 274], [150, 240], [280, 244], [400, 276], [470, 336], [452, 392], [330, 414], [160, 416], [64, 396]], { shine: [160, 272, 64, 13, -10] }) + inside(p("M30 380Q250 440 480 370V430H30Z", F, N, 0, V ? 0.08 : 0.2)) + rep(5, (i) => tr(50 + i * 17, 382 + i * 7, moving(p("M-9 -6Q-14 16 0 24Q14 16 9 -6Z", A, F, 1.4), sway(0, -6, 12, 1.7, i * 0.3)), 16 - i * 5)) + sigil(134, 252, 0.85, -14) + mark(262, 304, 1, 4) + face2(140, 320, 44, 28, [124, 370, 1]) + detail(372, 360, 1.2, 6),
      points: [[352, 110], [400, 50], [466, 90], [470, 180], [104, 430], [186, 436], [268, 436], [350, 432]]
    }),
    "Headless Chicken": () => {
      add(rad("jam", [[C, 0.3], [C, 0.42, 56], [M, 0.66, 86], [D, 0.8]], 44, 34, 66));
      const barrel = whole2([[256, 118], [192, 130], [150, 196], [150, 300], [190, 376], [256, 392]]);
      return {
        plate: swayed(fins([176, 160], [336, 160], [[70, 128], [84, 72], [136, 34], [196, 14], [256, 6], [316, 14], [376, 34], [428, 72], [442, 128]], { dip: 0.12, w: 2 }), 256, 160, 2, 3.4) + swayed(fins([196, 350], [316, 350], [[96, 392], [106, 444], [150, 484], [204, 502], [256, 508], [308, 502], [362, 484], [406, 444], [416, 392]], { dip: 0.12, w: 2 }), 256, 350, 3, 3) + bi(swayed(skin("M156 230C110 216 72 230 52 262C76 286 120 292 158 278Z", fin, 1.8), 156, 254, 9, 2.4)) + p(through2(barrel), u("jam"), I, 2.4) + g(flesh(barrel, { shine: [190, 172, 36, 15, -48] }), "", 0.66) + inside(l("M256 132C210 150 210 190 256 200S310 240 262 262S196 300 250 330S300 360 268 384", A, 20, 0.85) + l("M256 132C210 150 210 190 256 200S310 240 262 262S196 300 250 330S300 360 268 384", F, 5, 0.5) + bi(l("M176 150Q160 260 184 370M210 136Q196 260 214 384", F, 2, 0.4))) + sigil(256, 124, 0.95) + mark(256, 160, 0.7) + face2(256, 236, 48, 29, [256, 296, 1.15]) + detail(256, 352, 1),
        points: [[88, 100], [190, 30], [72, 260], [160, 470], [352, 470], [440, 260], [322, 30], [424, 100]]
      };
    },
    "Feather Star": () => {
      const list = rep2(13, (i) => {
        const q = -176 + i * 28, s = i % 2 ? 1 : -1;
        return [[at(q, 54, 256, 270), at(q + 6 * s, 130, 256, 270), at(q - 6 * s, 196, 256, 270), at(q - 20 * s, 236, 256, 270)]];
      });
      return {
        plate: list.map((q, i) => plume(q, 36, { n: 17, w: 7, color: i % 2 ? A : I, lag: i * 0.4 })).join("") + flesh(whole2([[256, 188], [208, 200], [178, 248], [186, 310], [222, 344], [256, 350]]), { shine: [216, 224, 26, 10, -38] }) + sigil(256, 194, 0.75) + mark(256, 224, 0.55) + face2(256, 268, 38, 26, [256, 318, 1]) + detail(256, 338, 0.5),
        points: [1, 2, 3, 5, 7, 9, 10, 11].map((i) => taper2(list[i], 4, 2).spot(0.72).map(round))
      };
    },
    "Sea Lily": () => {
      const list = rep2(9, (i) => {
        const q = -164 + i * 18.5, s = (i - 4) / 4;
        return [[at(q, 60, 256, 262), [256 + s * 130, 150 + s * s * 40], [256 + s * 196, 74 + s * s * 70], [256 + s * 214 + (s < 0 ? -10 : s > 0 ? 10 : 0), 30 + s * s * 110]]];
      });
      return {
        plate: ground(476) + swayed(skin(taper2([[256, 520], [268, 440], [248, 370], [256, 320]], 26, 34).outline, tail, 1.8) + rep(12, (i) => l("M" + (240 - i % 2) + " " + (348 + i * 13) + "h32", I, 2.4, 0.55)) + bi(l("M250 420Q200 416 184 440M250 456Q206 456 190 476", I, 4)), 256, 512, 1.4, 6) + list.map((q, i) => plume(q, 38, { n: 16, w: 8, color: i % 2 ? I : A, lag: i * 0.5 })).join("") + flesh(whole2([[256, 200], [200, 206], [170, 244], [190, 306], [228, 346], [256, 352]]), { shine: [212, 232, 28, 10, -34] }) + sigil(256, 206, 0.8) + mark(256, 230, 0.6) + face2(256, 270, 40, 26, [256, 318, 1]) + detail(256, 340, 0.5),
        points: [0, 1, 2, 3, 5, 6, 7, 8].map((i) => taper2(list[i], 4, 2).spot(0.8).map(round))
      };
    },
    "Brain Coral": () => {
      const dome = whole2([[256, 84], [150, 102], [62, 194], [36, 312], [56, 408], [150, 444], [256, 450]]), maze = (x, y, k, q) => tr(x, y, l("M-60 -18C-40 -44 -16 -40 -12 -18S14 6 28 -14S66 -30 62 0S28 28 4 18S-40 10 -34 34", D, 13, 0.62) + l("M-60 -18C-40 -44 -16 -40 -12 -18S14 6 28 -14S66 -30 62 0S28 28 4 18S-40 10 -34 34", F, 3, 0.5), q, k);
      return {
        plate: ground(448) + flesh(dome, { shine: [146, 142, 66, 19, -36] }) + inside([[92, 214, 1, 0], [186, 132, 1, 14], [318, 128, 1, -20], [420, 210, 1, 34], [74, 330, 1, 50], [438, 330, 1, -40], [130, 420, 1, 10], [256, 428, 1, 0], [384, 418, 1, -10]].map((q) => maze(q[0], q[1], q[2], q[3])).join("")) + sigil(256, 92, 1.2) + e(256, 280, 128, 104, body, N, 0, 0.7) + mark(256, 206, 0.9) + face2(256, 270, 62, 31, [256, 338, 1.3]) + detail(256, 392, 1.2),
        points: [[50, 260], [84, 166], [150, 108], [212, 90], [300, 90], [362, 108], [428, 166], [462, 260]]
      };
    },
    "Sea Pen": () => {
      const leaf = (i) => {
        const y = 356 - i * 38, w = 150 * Math.sin((i + 1.4) / 9.4 * pi) + 20;
        return swayed(skin("M246 " + (y + 20) + "C" + (246 - w * 0.5) + " " + (y + 26) + " " + (246 - w) + " " + (y - 4) + " " + (238 - w) + " " + (y - 50) + "C" + (246 - w * 0.6) + " " + (y - 40) + " " + (246 - w * 0.2) + " " + (y - 30) + " 246 " + (y - 14) + "Z", i % 2 ? tail : fin, 1.6) + l("M242 " + (y + 6) + "Q" + round(246 - w * 0.6) + " " + (y - 2) + " " + round(242 - w * 0.94) + " " + (y - 42), I, 1.4, 0.55) + rep(4, (k) => c(round(238 - w * (0.3 + k * 0.2)), round(y - 6 - k * k * 3.4), 4, i % 2 ? A : F)), 246, y, 3, 5, i * 0.4);
      };
      return {
        plate: ground(468) + bi(rep(9, leaf)) + skin(taper2([[256, 520], [256, 440], [256, 380]], 66, 44).outline, tail, 2) + flesh(whole2([[256, 20], [230, 60], [208, 180], [190, 280], [202, 370], [228, 404], [256, 410]]), { shine: [226, 180, 12, 46, 8] }) + sigil(256, 34, 0.8) + mark(256, 212, 0.55) + face2(256, 282, 36, 26, [256, 334, 1]) + detail(256, 380, 0.7),
        points: [[80, 260], [92, 184], [120, 120], [164, 66], [348, 66], [392, 120], [420, 184], [432, 260]]
      };
    },
    "Venus Basket": () => {
      const tube = whole2([[256, 36], [190, 44], [170, 90], [176, 220], [196, 360], [226, 440], [256, 450]]);
      return {
        plate: ground(462) + rep(17, (i) => l("M" + (226 + i * 3.8) + " 430Q" + (190 + i * 8.3) + " 470 " + (150 + i * 13.3) + " " + (490 + i % 3 * 8), F, 2.4, 0.7)) + flesh(tube, { shine: false }) + inside(rep(16, (i) => l("M120 " + (60 + i * 27) + "Q256 " + (76 + i * 27) + " 392 " + (60 + i * 27), F, 4, 0.55)) + rep(9, (i) => l("M" + (176 + i * 20) + " 30L" + (216 + i * 10) + " 460", F, 4, 0.55)) + rep(20, (i) => l("M" + (i * 40 - 200) + " 20l360 440M" + (712 - i * 40) + " 20l-360 440", F, 1.8, 0.4))) + e(256, 50, 66, 20, K, F, 3) + rep(9, (i) => c(194 + i * 15.5, round(50 + 19 * Math.sin(i / 8 * pi)), 5, F)) + e(256, 246, 66, 74, body, F, 2, 0.94) + glimmer(222, 204, 18, 9, -34) + sigil(256, 30, 0.8) + mark(256, 200, 0.5) + face2(256, 244, 36, 26, [256, 294, 1]) + tr(256, 392, moving(p("M-12 2C-10 -14 8 -16 14 -4C10 6 -4 12 -12 2Z", A, K, 1.4) + l("M12 -6L26 -14M12 -4L28 -4", A, 2), swim(5, -3, 3)), 0, 1.1) + detail(256, 340, 0.8),
        points: [[184, 100], [180, 190], [196, 300], [212, 380], [300, 380], [316, 300], [332, 190], [328, 100]]
      };
    },
    "Harp Sponge": () => {
      const vane = (dir, k, lag) => swayed(l("M0 0Q" + dir * 90 * k + " 24 " + dir * 214 * k + " -14", I, 13) + l("M0 0Q" + dir * 90 * k + " 24 " + dir * 214 * k + " -14", tail, 9) + rep(9, (i) => {
        const x = dir * (34 + i * 22) * k, y = 10 - Math.max(0, i - 4) * 5, h = (150 + 40 * Math.sin(i * 0.5)) * k;
        return l("M" + round(x) + " " + y + "V" + round(y - h), I, 4.2) + c(round(x), round(y - h), 9, i % 2 ? A : F, K, 1.4);
      }), 0, 0, 1.6, 5, lag);
      return {
        plate: ground(462) + bi(l("M256 420Q200 450 150 500M256 420Q230 460 214 510", I, 6)) + skin(taper2([[256, 480], [250, 400], [256, 330]], 34, 44).outline, tail, 2) + tr(256, 300, g(vane(-1, 0.78, 1) + vane(1, 0.78, 1.6), "", 0.7), 0, 0.9) + tr(256, 350, vane(-1, 1.06, 0) + vane(1, 1.06, 0.8)) + rep(5, (i) => l("M" + (216 + i * 20) + " 300V" + (70 + Math.abs(i - 2) * 24), I, 4.4) + c(216 + i * 20, 66 + Math.abs(i - 2) * 24, 11, i % 2 ? A : F, K, 1.6)) + flesh(whole2([[256, 244], [196, 254], [164, 304], [176, 366], [216, 398], [256, 404]]), { shine: [210, 278, 30, 11, -36] }) + sigil(256, 250, 0.8) + mark(256, 278, 0.6) + face2(256, 320, 42, 27, [256, 372, 1.05]) + detail(256, 394, 0.5),
        points: [[54, 170], [102, 150], [150, 160], [216, 114], [296, 114], [362, 160], [410, 150], [458, 170]]
      };
    },
    "Ping Pong Sponge": () => {
      const ball = (x, y, r2, lag) => swayed(l("M256 " + (y + r2 + 40 > 420 ? 420 : 300) + "Q" + round((256 + x) / 2) + " " + (y + r2 + 20) + " " + x + " " + y, I, 7) + c(x, y, r2, body, I, 2.2) + glimmer(round(x - r2 * 0.3), round(y - r2 * 0.4), round(r2 * 0.34), round(r2 * 0.18)) + c(round(x + r2 * 0.2), round(y + r2 * 0.2), round(r2 * 0.22), A, N, 0, 0.55), 256, 330, 2.4, 4.4 + lag * 0.2, lag);
      return {
        plate: ground(466) + bi(l("M256 430Q210 460 160 500M256 440Q236 470 220 510", I, 6)) + skin(taper2([[256, 500], [264, 420], [250, 340], [256, 260]], 28, 22).outline, tail, 2) + ball(84, 150, 40, 0) + ball(428, 150, 40, 1) + ball(150, 62, 34, 2) + ball(362, 62, 34, 3) + ball(66, 268, 33, 1.5) + ball(446, 268, 33, 2.5) + ball(126, 364, 27, 0.7) + ball(386, 364, 27, 1.9) + flesh(whole2([[256, 66], [180, 84], [136, 150], [140, 230], [192, 288], [256, 298]]), { shine: [192, 118, 38, 16, -40] }) + sigil(256, 74, 1) + mark(256, 118, 0.8) + face2(256, 182, 48, 29, [256, 240, 1.15]) + detail(256, 276, 0.8),
        points: [[62, 134], [136, 42], [48, 254], [112, 352], [400, 352], [464, 254], [376, 42], [450, 134]]
      };
    },
    "Tube Worm": () => {
      const tube = (x, top, w, lag, hot) => {
        const h = 500 - top;
        return swayed(p("M" + (x - w * 0.62) + " " + (top + 14) + "C" + (x - w * 1.5) + " " + (top - w * 1.1) + " " + (x - w * 0.9) + " " + (top - w * 2.7) + " " + x + " " + (top - w * 3) + "C" + (x + w * 0.9) + " " + (top - w * 2.7) + " " + (x + w * 1.5) + " " + (top - w * 1.1) + " " + (x + w * 0.62) + " " + (top + 14) + "Z", A, F, 2) + rep(9, (i) => l("M" + x + " " + (top + 6) + "Q" + round(x + (i - 4) * w * 0.36) + " " + round(top - w * 1.5) + " " + round(x + (i - 4) * w * 0.2) + " " + round(top - w * 2.6), D, 2.4, 0.45)), x, top, 3.6, 3.6, lag) + skin("M" + (x - w * 0.82) + " " + top + "Q" + x + " " + (top - w * 0.36) + " " + (x + w * 0.82) + " " + top + "L" + (x + w) + " " + (top + h) + "H" + (x - w) + "Z", hot ? body : tail, 2.2) + e(x, top, w * 0.82, w * 0.22, hot ? gloss : tail, F, 2) + rep(Math.floor(h / 46), (i) => l("M" + round(x - w * 0.86) + " " + (top + 40 + i * 46) + "q" + round(w * 0.86) + " " + round(w * 0.3) + " " + round(w * 1.72) + " 0", I, 2.4, 0.5));
      };
      return {
        plate: tube(74, 232, 34, 1) + tube(438, 214, 35, 2) + tube(152, 176, 37, 0.4) + tube(356, 190, 37, 1.5) + ground(482) + canvas("M194 236Q256 209 318 236L332 500H180Z") + tube(256, 236, 76, 0, true) + trim("M194 300Q256 322 318 300", B) + glimmer(204, 300, 11, 48, 4) + sigil(256, 238, 0.8) + mark(256, 286, 0.7) + face2(256, 344, 42, 28, [256, 402, 1.15]) + detail(256, 444, 1),
        points: [[64, 160], [150, 92], [196, 60], [240, 26], [272, 26], [316, 60], [358, 108], [446, 140]]
      };
    },
    "Tree Worm": () => {
      const tree = (x, lag, f) => swayed(l("M" + x + " 280V40", I, 9) + rep(7, (i) => {
        const y = 268 - i * 34, w = 84 - i * 10.4;
        return p("M" + (x - w) + " " + y + "C" + (x - w * 0.8) + " " + (y + 28) + " " + (x + w * 0.8) + " " + (y + 28) + " " + (x + w) + " " + (y - 10) + "C" + (x + w * 0.5) + " " + (y - 20) + " " + (x - w * 0.5) + " " + (y - 18) + " " + (x - w) + " " + y + "Z", i % 2 ? f : fin, F, 2) + rep(9, (k) => l("M" + round(x - w + k * w / 4) + " " + round(y + 12 * Math.sin(k / 8 * pi) - k) + "v" + (12 - i), F, 2.2, 0.7));
      }), x, 290, 3.4, 4.4, lag);
      return {
        plate: ground(470) + tree(140, 0, A) + tree(372, 1.4, A) + flesh([[256, 262], [168, 262], [84, 296], [44, 372], [60, 448], [160, 478], [256, 482], [352, 478], [452, 448], [468, 372], [428, 296], [344, 262]], { shine: [146, 304, 66, 13, -14] }) + inside(rep(26, (i) => c(60 + i * 83 % 400, 280 + i * 47 % 190, 9 + i % 3 * 3, D, N, 0, 0.35) + c(60 + i * 83 % 400, 280 + i * 47 % 190, 4, F, N, 0, 0.5))) + e(256, 372, 122, 78, body, N, 0, 0.75) + sigil(256, 270, 0.95) + mark(256, 314, 0.75) + face2(256, 366, 56, 29, [256, 426, 1.25]) + detail(256, 462, 0.8),
        points: [[64, 262], [110, 160], [140, 60], [210, 250], [302, 250], [372, 60], [402, 160], [448, 262]]
      };
    },
    "Giant Clam": () => {
      const rim = (y, h, n = 5) => {
        let d = "M20 " + y;
        for (let i = 0; i < n; i++) {
          const w = 472 / n, x = 20 + i * w;
          d += "Q" + round(x + w * 0.25) + " " + (y - h) + " " + round(x + w * 0.5) + " " + y + "Q" + round(x + w * 0.75) + " " + (y + h) + " " + round(x + w) + " " + y;
        }
        return d;
      };
      return {
        plate: ground(474) + swayed(skin(rim(166, 62) + "C480 60 380 14 256 14S32 60 20 166Z", body, 2.4) + rep(7, (i) => l("M256 20Q" + (30 + i * 75) + " 40 " + (52 + i * 68) + " " + (140 + i % 2 * 20), D, 8, 0.42)) + glimmer(140, 66, 52, 13, -20), 256, 60, 1.4, 5) + p("M34 190Q256 120 478 190V330Q256 400 34 330Z", K, I, 2) + p(rim(226, 40) + "C480 330 380 380 256 380S32 330 20 226Z", A, F, 2.4) + rep(16, (i) => c(56 + i * 27, round(246 + 12 * Math.sin(i * 2)), 8, K, F, 2.4)) + flesh([[56, 270], [140, 236], [256, 226], [372, 236], [456, 270], [430, 340], [256, 372], [82, 340]], { shine: [140, 256, 50, 9, -8] }) + swayed(skin(rim(364, -46) + "C480 440 380 500 256 500S32 440 20 364Z", gloss, 2.4) + rep(7, (i) => l("M256 496Q" + (30 + i * 75) + " 470 " + (52 + i * 68) + " " + (372 + i % 2 * 16), D, 8, 0.42)), 256, 480, 0.8, 5) + sigil(256, 232, 0.85) + mark(256, 256, 0.55) + face2(256, 296, 64, 28, [256, 346, 1.2]) + detail(256, 452, 1.3),
        points: [[40, 214], [94, 252], [160, 222], [224, 254], [288, 254], [352, 222], [418, 252], [472, 214]]
      };
    },
    "Oyster": () => {
      add(rad("pearl", [["#ffffff", 1], [F, 1, 40], [C, 0.9, 82], [M, 1]], 38, 32, 70));
      return {
        plate: ground(474) + swayed(skin("M44 250C20 150 90 40 210 22C330 6 450 60 474 170C482 220 470 250 452 270Z", gloss, 2.4) + rep(5, (i) => l("M" + (66 + i * 18) + " " + (244 - i * 4) + "C" + (54 + i * 28) + " " + (150 + i * 14) + " " + (150 + i * 20) + " " + (60 + i * 30) + " " + (260 + i * 4) + " " + (44 + i * 32) + "S" + (440 - i * 24) + " " + (120 + i * 22) + " " + (440 - i * 18) + " " + (250 - i * 4), D, 7, 0.4)) + p("M70 254C70 170 140 96 256 92S446 170 444 262Z", F, N, 0, V ? 0.1 : 0.28), 256, 270, 1.2, 5.4) + p("M40 262Q256 214 474 270Q470 380 256 404Q50 390 40 262Z", K, I, 2) + p("M58 296Q100 256 160 280T290 274T456 296Q440 384 256 396Q80 384 58 296Z", A, F, 2, 0.8) + light(256, 250, 170) + g(field(through2(whole2([[256, 128], [180, 148], [140, 214], [150, 296], [204, 346], [256, 354]])), 256, 240, 0.94, 0.9, "mantle")) + c(256, 240, 114, u("pearl"), F, 2.4, V ? 0.5 : 0.82) + glimmer(210, 178, 36, 18, -38) + swayed(skin("M30 330C60 350 100 336 140 354S230 346 270 358S380 340 420 350S470 336 486 320C490 420 400 490 256 494S20 430 30 330Z", body, 2.4) + rep(4, (i) => l("M" + (52 + i * 14) + " " + (372 + i * 18) + "Q256 " + (430 + i * 22) + " " + (464 - i * 14) + " " + (364 + i * 18), D, 7, 0.4)) + trim("M44 356Q256 400 474 346", B), 256, 480, 0.6, 6) + sigil(256, 134, 0.95) + mark(256, 174, 0.75) + face2(256, 236, 46, 29, [256, 296, 1.15]) + detail(256, 442, 1.4),
        points: [[52, 200], [96, 108], [170, 50], [70, 330], [442, 330], [342, 50], [416, 108], [462, 200]]
      };
    },
    "Scallop": () => {
      let rim = "M176 86H336L352 122";
      const n = 11;
      const pts = arc2(256, 180, 232, 262, 2, 178, n + 1);
      rim = "M174 78Q256 62 338 78L350 128";
      pts.forEach(([x, y], i) => {
        if (!i) rim += "L" + x + " " + y;
        else {
          const [px, py] = pts[i - 1], mx = (x + px) / 2, my = (y + py) / 2;
          rim += "Q" + round(mx + (mx - 256) * 0.16) + " " + round(my + (my - 180) * 0.16) + " " + x + " " + y;
        }
      });
      rim += "L162 128Z";
      return {
        plate: tr(0, 14, skin(rim, tail, 2)) + skin("M160 128L128 74Q256 40 384 74L352 128Z", gloss, 2.2) + field(rim, 256, 250, 1.86, 1.64) + inside(glimmer(150, 166, 54, 17, -48) + pts.map(([x, y], i) => i ? "" : "").join("") + rep(n + 1, (i) => {
          const [x, y] = pts[i];
          return l("M256 60Q" + round((256 + x) / 2) + " " + round((60 + y) / 2 - 10) + " " + x + " " + y, D, 9, 0.4) + l("M256 60Q" + round((256 + x) / 2) + " " + round((60 + y) / 2 - 10) + " " + x + " " + y, F, 2, 0.4);
        }) + rep(3, (i) => l(through2(arc2(256, 180, 232 - (i + 1) * 46, 262 - (i + 1) * 52, 2, 178, 15), false), D, 5, 0.26))) + rep(n, (i) => {
          const [x, y] = pts[i], [x2, y2] = pts[i + 1], mx = (x + x2) / 2, my = (y + y2) / 2;
          return moving(c(round(mx), round(my), 8, K, A, 4) + c(round(mx - 2), round(my - 2), 2.4, "#ffffff"), kit.fade(0.4, 1, 2.4, i * 0.3));
        }) + sigil(256, 92, 1) + mark(256, 158, 0.9) + e(256, 254, 116, 82, body, N, 0, 0.6) + face2(256, 246, 58, 31, [256, 312, 1.25]) + detail(256, 372, 1.2),
        points: [[60, 260], [96, 344], [160, 408], [226, 440], [286, 440], [352, 408], [416, 344], [452, 260]]
      };
    },
    "Conch": () => {
      const whorl = [[500, 60, 1], [440, 74], [376, 90], [312, 110], [240, 150], [176, 220], [156, 300], [190, 372], [270, 410], [356, 392], [420, 330], [446, 250], [460, 170]];
      return {
        plate: ground(468) + p("M60 456C70 410 130 384 210 386L300 408C330 430 332 458 300 466H90Z", tail, I, 2) + field(through2(whorl), 320, 240, 1.4, 1.42, "shell") + inside(rep(6, (i) => l("M" + (492 - i * 40) + " " + (40 + i * 6) + "Q" + (470 - i * 44) + " " + (130 + i * 34) + " " + (520 - i * 26) + " " + (190 + i * 46), D, 10, 0.42)) + rep(7, (i) => l("M" + (150 + i * 20) + " " + (250 + i * 24) + "Q300 " + (190 + i * 34) + " 470 " + (150 + i * 40), F, 2, 0.25)), "shell") + [[404, 78, -8], [336, 94, -16], [264, 126, -30], [198, 182, -46], [154, 262, -80]].map(([x, y, q], i) => tr(x, y, p("M-16 12Q-4 -6 0 " + (-24 - i * 4) + "Q6 -6 18 12Z", gloss, I, 1.8), q)).join("") + p("M170 270C120 300 104 356 130 402C170 430 240 424 282 398C240 384 206 340 212 288Z", A, F, 2.6) + glimmer(300, 160, 60, 13, -28) + bi("") + flesh([[70, 390], [84, 344], [130, 318], [184, 326], [220, 364], [224, 414], [180, 446], [112, 446]], { shine: [112, 346, 22, 8, -28] }) + skin(taper2([[112, 348], [92, 292], [72, 252]], 20, 17).outline, body, 1.7) + skin(taper2([[176, 340], [178, 284], [176, 240]], 20, 17).outline, body, 1.7) + c(70, 244, 29, gloss, I, 2) + c(176, 232, 29, gloss, I, 2) + pair(123, 238, 53, 21, "stalk") + sigil(146, 330, 0.6, 8) + mark(150, 362, 0.5) + lip(138, 400, 1.2) + detail(330, 330, 1.2, -20),
        points: [[490, 74], [416, 88], [330, 116], [226, 176], [150, 290], [260, 420], [400, 366], [452, 230]]
      };
    },
    "Sea Butterfly": () => {
      const wing = "M226 214C190 120 110 50 30 40C-10 80 -8 160 30 214C70 262 150 280 226 262Z";
      return {
        plate: field(through2(arc2(256, 356, 104, 100, 0, 360, 13).slice(0, -1)), 256, 356, 0.84, 0.8, "shell") + l(through2(coil2(262, 360, 80, 8, 1.9, -70, 30), false), K, 8, 0.6) + l(through2(coil2(262, 360, 80, 8, 1.9, -70, 30), false), I, 2.4) + bi(swayed(skin(wing, fin, 2.4) + l("M216 224Q150 120 44 70M218 236Q130 160 22 150M222 250Q140 220 48 214", I, 1.8, 0.5) + p("M206 210C176 140 120 90 60 78C40 110 44 160 74 194C110 226 160 238 206 240Z", F, N, 0, 0.16) + trim("M30 56C4 92 6 160 44 204", B), 232, 236, 9, 1.7)) + bi(swayed(l("M238 120C228 80 206 56 182 48", I, 6) + c(180, 46, 7, F), 238, 120, 7, 2.6)) + sigil(256, 116, 0.95) + flesh(whole2([[256, 108], [202, 122], [170, 176], [176, 238], [214, 284], [256, 292]]), { shine: [212, 152, 28, 12, -40] }) + mark(256, 148, 0.7) + face2(256, 202, 42, 28, [256, 258, 1.05]) + detail(256, 420, 0.9),
        points: [[40, 60], [16, 130], [46, 206], [130, 246], [382, 246], [466, 206], [496, 130], [472, 60]]
      };
    },
    "Sea Angel": () => {
      add(rad("halo2", [[C, 0.16], [C, 0.26, 60], [F, 0.5, 92], [F, 0.75]], 48, 40, 60));
      const wing = "M214 262C170 210 100 186 36 206C14 230 26 270 60 290C110 312 170 306 216 300Z", robe = whole2([[256, 210], [206, 226], [184, 300], [202, 400], [236, 480], [256, 506]]);
      return {
        plate: moving(e(256, 34, 66, 14, N, F, 5, 0.9) + light(256, 34, 60), swim(0, -5, 3.4)) + bi(swayed(skin(wing, fin, 2.4) + l("M206 268Q140 220 56 228M208 282Q130 260 46 258", I, 1.8, 0.5) + trim("M40 214Q26 240 62 280", B), 216, 280, 12, 1.5)) + p(through2(robe), u("halo2"), F, 2.4) + p("M256 256C226 280 222 350 240 420Q256 446 272 420C290 350 286 280 256 256Z", A, F, 1.6, 0.85) + light(256, 330, 74) + bi(l("M206 250Q190 320 214 410", "#ffffff", 5, 0.4)) + bi(swayed(skin("M214 100C194 74 186 46 194 22C216 34 234 60 238 92Z", gloss, 1.9), 224, 100, 6, 2.8)) + sigil(256, 88, 0.8) + flesh(whole2([[256, 78], [198, 92], [162, 148], [172, 214], [214, 256], [256, 262]]), { shine: [206, 122, 30, 13, -38] }) + mark(256, 116, 0.75) + face2(256, 172, 42, 28, [256, 226, 1.05]) + detail(256, 372, 1),
        points: [[40, 214], [36, 268], [100, 298], [160, 236], [352, 236], [412, 298], [476, 268], [472, 214]]
      };
    },
    "Blue Dragon": () => {
      const fan = (x, y, q, k, n, lag) => tr(x, y, swayed(skin("M12 -20C-14 -24 -40 -20 -58 -8V10C-40 20 -14 24 12 20Z", body, 1.8) + rep(n, (i) => {
        const h = (i - (n - 1) / 2) / ((n - 1) / 2), r2 = 118 - Math.abs(h) * 26, w = (90 + h * 74) * pi / 180;
        return p("M-48 " + round(h * 11 - 6) + "Q" + round(-48 - r2 * 0.5 * Math.sin(w)) + " " + round(h * 11 - r2 * 0.55 * -Math.cos(w) - 5) + " " + round(-48 - r2 * Math.sin(w)) + " " + round(r2 * -Math.cos(w)) + "Q" + round(-48 - r2 * 0.5 * Math.sin(w)) + " " + round(h * 11 - r2 * 0.55 * -Math.cos(w) + 7) + " -48 " + round(h * 11 + 6) + "Z", i % 2 ? tail : fin, I, 1.5) + c(round(-48 - r2 * 0.94 * Math.sin(w)), round(r2 * 0.94 * -Math.cos(w)), 4, A);
      }), 0, 0, 7, 2.8, lag), q, k);
      const pairs = [[212, 210, 20, 1.02, 11, 0], [218, 316, -8, 0.82, 9, 0.8], [230, 404, -24, 0.58, 7, 1.6]];
      return {
        plate: pairs.map((q) => fan(...q)).join("") + flip(pairs.map(([x, y, q, k, n, lag]) => fan(x, y, q, k, n, lag + 0.4)).join("")) + flesh(whole2([[256, 56], [206, 72], [184, 130], [198, 196], [208, 270], [216, 340], [232, 430], [256, 520, 1]]), { shine: [214, 108, 26, 12, -40] }) + inside(l("M256 210V500", F, 13, 0.5) + bi(l("M226 200Q236 340 250 480", D, 6, 0.5))) + bi(swayed(skin("M214 74C196 52 192 30 200 12C218 24 232 46 234 66Z", gloss, 1.8), 222, 74, 7, 2.4)) + sigil(256, 66, 0.8) + mark(256, 96, 0.65) + face2(256, 144, 38, 26, [256, 192, 1]) + detail(256, 250, 0.8) + l("M0 500Q60 488 120 502M392 496Q450 486 512 500", F, 2, 0.4),
        points: [[50, 130], [30, 220], [70, 310], [96, 400], [416, 400], [442, 310], [482, 220], [462, 130]]
      };
    },
    "Spanish Dancer": () => {
      const ruffle = (rx, ry, n, amp, y, from = 0) => {
        const pts = Array.from({ length: n * 2 }, (_, i) => {
          const q = from + i * 180 / n, k = i % 2 ? 1 : 1 - amp;
          return at(q, 1, 0, 0) && [round(256 + rx * k * Math.cos(q * pi / 180)), round(y + ry * k * Math.sin(q * pi / 180))];
        });
        return through2(pts);
      };
      return {
        plate: moving(skin(ruffle(252, 214, 15, 0.13, 280), tail, 2.4) + rep(30, (i) => l("M" + [256 + 120 * Math.cos(i * 12 * pi / 180), 272 + 100 * Math.sin(i * 12 * pi / 180)].map(round).join(" ") + "L" + [256 + 226 * Math.cos(i * 12 * pi / 180), 280 + 192 * Math.sin(i * 12 * pi / 180)].map(round).join(" "), I, 1.6, 0.4)), sway(256, 280, 3, 4)) + moving(skin(ruffle(196, 164, 13, 0.14, 270, 8), A, 2.2), sway(256, 270, -4, 3.4)) + p(ruffle(196, 164, 13, 0.14, 270, 8), body, N, 0, 0.5) + bi(swayed(skin("M210 132C186 100 178 62 190 30C214 46 234 82 238 118Z", gloss, 2) + rep(4, (i) => l("M" + (194 + i * 7) + " " + (56 + i * 16) + "l20 -7", I, 2, 0.6)), 222, 130, 7, 2.8)) + flesh(whole2([[256, 128], [174, 146], [128, 218], [134, 306], [190, 366], [256, 376]]), { shine: [190, 178, 42, 16, -38] }) + inside(rep(22, (i) => c(140 + i * 71 % 232, 146 + i * 53 % 220, 4 + i % 3 * 2, F, N, 0, 0.42))) + trim(through2(arc2(256, 252, 110, 106, 100, 440, 17), false), B) + sigil(256, 136, 0.95) + mark(256, 176, 0.8) + face2(256, 242, 52, 29, [256, 302, 1.2]) + detail(256, 346, 1),
        points: rep8((i) => [round(256 + 226 * Math.cos((-112 + i * 45) * pi / 180)), round(280 + 190 * Math.sin((-112 + i * 45) * pi / 180))])
      };
    },
    "Iron Snail": () => {
      const rim = [[486, 250], [470, 340], [400, 392], [300, 388], [222, 330], [204, 236], [246, 140], [340, 88], [440, 128]];
      const plate = (x, y, k, q) => tr(x, y, p("M-22 -14C-14 -22 14 -22 22 -14L18 16Q0 30 -18 16Z", gloss, I, 1.8) + l("M-12 -6Q0 -12 12 -6", F, 2.4, 0.6), q, k);
      return {
        plate: ground(476) + rep(12, (i) => plate(118 + i * 30, 446 + 8 * Math.sin(i), 1.02, i * 2 - 10)) + p("M70 440C90 380 180 350 300 372C400 390 450 420 462 456Q260 482 70 440Z", tail, I, 2) + rep(13, (i) => plate(104 + i * 28, 420 + 6 * Math.sin(i * 1.3), 1, i * 2 - 12)) + rep(12, (i) => plate(128 + i * 27, 392 + 5 * Math.sin(i), 0.92, i * 2 - 10)) + field(through2(rim), 346, 240, 1.18, 1.24, "shell") + p(through2(rim), K, N, 0, 0.34) + inside(rep(9, (i) => l("M" + (200 + i * 36) + " 60Q" + (180 + i * 40) + " 240 " + (220 + i * 34) + " 420", D, 9, 0.4)), "shell") + l(through2(coil2(350, 236, 122, 10, 2, -160, 34), false), K, 12, 0.8) + l(through2(coil2(350, 236, 122, 10, 2, -160, 34), false), A, 3.4) + glimmer(290, 134, 54, 14, -28) + soft(c(350, 236, 9, A)) + flesh([[52, 356], [64, 286], [116, 246], [180, 250], [222, 300], [220, 370], [170, 412], [94, 410]], { shine: [104, 282, 28, 11, -34] }) + swayed(l("M96 262C80 220 60 190 34 174", I, 8) + l("M156 250C158 206 148 170 128 146", I, 8) + c(32, 172, 7, A) + c(126, 144, 7, A), 126, 256, 5, 3.4) + sigil(142, 252, 0.65, 4) + mark(140, 284, 0.55) + face2(136, 326, 36, 25, [132, 376, 1.05]) + detail(420, 330, 1.1, -20),
        points: [[214, 200], [270, 118], [360, 90], [450, 150], [484, 260], [440, 366], [118, 446], [300, 450]]
      };
    },
    "Tunicate": () => {
      add(rad("hood", [[C, 0.2], [C, 0.3, 55], [F, 0.4, 88], [F, 0.8]], 46, 40, 62));
      return {
        plate: ground(474) + swayed(skin(taper2([[262, 500], [276, 440], [256, 390], [256, 340]], 60, 86).outline, tail, 2) + p("M256 60C130 40 34 120 34 230C40 300 100 330 170 330C190 366 320 366 342 330C412 330 472 300 478 230C478 120 382 40 256 60Z", u("hood"), I, 2.8) + flesh(whole2([[256, 60], [150, 72], [66, 130], [38, 214], [104, 206], [180, 196], [256, 194]]), { shine: [136, 116, 60, 17, -32] }) + p("M46 220Q256 170 466 220Q420 300 256 306Q92 300 46 220Z", K, I, 2.6) + p("M120 268Q256 220 392 268Q340 300 256 302Q172 300 120 268Z", A, N, 0, 0.45) + rep(17, (i) => l("M" + (66 + i * 23.8) + " " + round(214 - 24 * Math.sin(i / 16 * pi)) + "v" + (14 + i % 2 * 7), F, 3, 0.85)) + p("M42 226Q256 330 470 226C470 300 412 330 342 330Q256 356 170 330C100 330 46 300 42 226Z", body, I, 2.4, 0.92) + bi(l("M96 296Q160 326 236 330", F, 4, 0.3)) + sigil(256, 66, 1.1) + mark(256, 104, 0.8) + pair(256, 142, 74, 26, "round") + lip(256, 178, 0.9) + detail(256, 322, 1.1), 262, 480, 1.6, 5.4),
        points: [[44, 190], [84, 116], [150, 72], [70, 300], [442, 300], [362, 72], [428, 116], [468, 190]]
      };
    }
  };
};

// art/species/breathers.js
var breathers = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, moving, sway, swim, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, eye, lip, pair, pi } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, profile, face: face2, tailfin, swimmer, around } = parts(kit);
  const pale = V ? 0.16 : 0.84;
  const whiskers = (x, y, n = 3, w = 74, drop = 12) => bi(rep(n, (i) => l("M" + (x - 8) + " " + (y + i * 7) + "Q" + (x - w * 0.6) + " " + (y - 8 + i * 10) + " " + (x - w) + " " + (y - 10 + i * drop), F, 2, 0.8)));
  const muzzle = (x, y, w, h) => bi(e(x - w * 0.46, y, w * 0.56, h, F, N, 0, pale)) + bi(dots([[x - w * 0.62, y - 3, 2.2], [x - w * 0.42, y + 6, 2.2], [x - w * 0.74, y + 8, 2.2]].map((q) => q.map(round)), K, 0.5));
  const nose = (x, y, r2 = 13) => p("M" + (x - r2) + " " + (y - r2 * 0.5) + "Q" + x + " " + (y - r2) + " " + (x + r2) + " " + (y - r2 * 0.5) + "Q" + (x + r2 * 0.7) + " " + (y + r2 * 0.6) + " " + x + " " + (y + r2 * 0.8) + "Q" + (x - r2 * 0.7) + " " + (y + r2 * 0.6) + " " + (x - r2) + " " + (y - r2 * 0.5) + "Z", K) + e(x - r2 * 0.3, y - r2 * 0.4, r2 * 0.3, r2 * 0.16, "#ffffff", N, 0, 0.7);
  const teeth = (list, f = F) => list.map(([x, y, w, h, q = 0]) => tr(x, y, p("M-" + w + " 0L0 " + h + "L" + w + " 0Z", f), q)).join("");
  const sea2 = (y, o = 0.55) => p("M0 " + y + "Q64 " + (y - 16) + " 128 " + y + "T256 " + y + "T384 " + y + "T512 " + y + "V512H0Z", M, N, 0, o) + l("M0 " + y + "Q64 " + (y - 16) + " 128 " + y + "T256 " + y + "T384 " + y + "T512 " + y, F, 2.4, 0.6);
  const flukes = (x, y, k, q) => tr(x, y, swayed(skin("M-14 -10C10 -30 40 -70 84 -78C86 -48 66 -14 44 0C66 14 86 48 84 78C40 70 10 30 -14 10Z", tail, 2) + l("M4 -8Q44 -36 74 -62M4 8Q44 36 74 62", I, 1.3, 0.5), 0, 0, 7, 2.6), q, k);
  return {
    "Sea Otter": () => ({
      plate: swayed(skin("M96 402C40 392 6 420 -8 470C40 480 96 474 128 448Z", fin, 2) + skin("M416 402C472 392 506 420 520 470C472 480 416 474 384 448Z", fin, 2), 256, 430, 1.6, 5) + flesh([[256, 300], [150, 322], [92, 398], [110, 480], [256, 520], [402, 480], [420, 398], [362, 322]], { part: "coat", shine: false }) + bi(skin("M150 128C122 116 112 140 124 162C132 176 148 176 158 166Z", gloss, 2) + e(140, 146, 9, 12, A, N, 0, 0.6)) + sigil(256, 90, 1.05) + flesh(whole2([[256, 80], [178, 94], [134, 158], [138, 238], [184, 298], [256, 312]]), { shine: [186, 126, 38, 15, -38] }) + inside(p(through2(whole2([[256, 150], [190, 146], [156, 190], [166, 260], [210, 306], [256, 314]])), F, N, 0, V ? 0.1 : 0.3)) + mark(256, 126, 0.7) + pair(256, 196, 54, 27, "round") + muzzle(256, 252, 44, 25) + whiskers(222, 246) + nose(256, 232, 16) + lip(256, 266, 0.85) + bi(swayed(skin("M150 352C176 330 214 340 232 366C236 388 216 402 196 398C172 396 148 380 150 352Z", gloss, 2) + l("M222 376q8 6 6 14M210 384q7 6 4 12", I, 1.6, 0.6), 150, 360, 4, 3)) + tr(256, 392, moving(p("M-34 26L-52 -8Q-56 -32 -30 -36Q-14 -58 10 -42Q42 -48 48 -14L30 26Z", A, K, 2.6) + l("M-22 -28L-10 20M2 -36V22M24 -30L14 20", F, 2.6, 0.8), swim(0, -4, 3))) + sea2(448) + detail(326, 420, 0.9),
      points: [[30, 440], [96, 360], [140, 124], [120, 220], [392, 220], [372, 124], [416, 360], [482, 440]]
    }),
    "Penguin": () => ({
      plate: bi(skin("M196 456C160 456 138 474 140 494H236C240 476 226 460 210 456Z", A, K, 2) + swayed(skin("M150 220C110 250 76 316 70 384C96 392 126 366 146 330Z", tail, 2.2) + trim("M134 244Q96 304 84 370", B), 150, 226, 9, 2.2)) + sigil(256, 46, 1) + flesh(whole2([[256, 40], [188, 56], [148, 122], [140, 210], [120, 310], [134, 412], [190, 466], [256, 476]]), { shine: [196, 88, 32, 14, -40] }) + inside(p("M100 0H412V200Q412 240 380 260V480H132V260Q100 240 100 200Z", K, N, 0, V ? 0.1 : 0.34) + p(through2(whole2([[256, 208], [196, 214], [160, 290], [164, 400], [206, 462], [256, 470]])), F, N, 0, V ? 0.13 : 0.9) + bi(p("M152 152C176 128 206 136 208 168C210 206 186 228 158 224C140 204 138 176 152 152Z", A, N, 0, 0.8)) + p("M190 222Q256 270 322 222Q300 296 256 300Q212 296 190 222Z", A, N, 0, 0.3)) + mark(256, 82, 0.7) + pair(256, 138, 44, 25, "round") + p("M226 170Q256 154 286 170Q276 196 256 212Q236 196 226 170Z", A, K, 2.4) + l("M230 176Q256 190 282 176", K, 2.6, 0.8) + tr(256, 238, g(kit.lip(0, 0, 0.8))) + detail(256, 380, 1.4),
      points: [[78, 370], [104, 290], [140, 330], [160, 440], [352, 440], [372, 330], [408, 290], [434, 370]]
    }),
    "Seal": () => ({
      plate: p("M0 446Q120 424 256 436T512 430V512H0Z", D, I, 1.6, 0.8) + swayed(skin("M416 380C460 350 494 350 512 372C506 398 488 406 466 404C484 424 480 444 460 452C430 446 412 424 404 400Z", fin, 2), 416, 390, 7, 3) + flesh([[250, 200], [340, 226], [420, 300], [452, 380], [420, 434], [300, 452], [160, 452], [100, 430], [104, 350]], { part: "coat", shine: false }) + inside(rep(18, (i) => e(280 + i * 53 % 170, 230 + i * 41 % 200, 10 + i % 3 * 4, 7 + i % 2 * 3, D, N, 0, 0.34)), "coat") + bi("") + swayed(skin("M130 396C82 400 46 428 34 466C80 476 132 466 166 440Z", fin, 2) + l("M128 412Q84 426 58 456M146 424Q110 440 92 460", I, 1.4, 0.5), 150, 410, 6, 2.8) + swayed(skin("M330 404C366 416 392 440 398 470C354 478 312 464 294 440Z", fin, 2), 316, 412, 5, 3.2) + sigil(214, 88, 1, -6) + flesh(whole2([[256, 82], [170, 98], [116, 172], [122, 262], [180, 326], [256, 338]]).map(([x, y]) => [x - 40, y]), { shine: [146, 134, 44, 17, -38] }) + mark(216, 132, 0.85) + pair(216, 202, 62, 36, "round") + tr(-40, 0, muzzle(256, 268, 50, 27) + whiskers(218, 262) + nose(256, 244, 17) + lip(256, 284, 0.95)) + detail(352, 330, 1.2, 24),
      points: [[50, 456], [106, 440], [90, 180], [116, 300], [310, 300], [380, 260], [440, 340], [500, 380]]
    }),
    "Walrus": () => ({
      plate: p("M0 456Q120 436 256 446T512 440V512H0Z", D, I, 1.6, 0.8) + flesh([[256, 210], [136, 250], [62, 360], [66, 452], [256, 482], [446, 452], [450, 360], [376, 250]], { part: "coat", shine: false }) + inside(rep(7, (i) => l("M" + (70 + i * 8) + " " + (330 + i * 22) + "Q256 " + (400 + i * 18) + " " + (442 - i * 8) + " " + (330 + i * 22), D, 5, 0.3)), "coat") + bi(swayed(skin("M118 396C66 398 26 428 14 472C64 484 130 476 168 446Z", fin, 2) + l("M118 412Q70 430 42 464M140 424Q104 446 86 470", I, 1.4, 0.5), 140, 410, 5, 3)) + sigil(256, 60, 1.05) + flesh(whole2([[256, 52], [176, 68], [124, 138], [122, 224], [164, 290], [256, 308]]), { shine: [180, 104, 42, 16, -38] }) + inside(l("M170 92Q256 76 342 92M160 108Q256 90 352 108", D, 4, 0.35)) + mark(256, 106, 0.75) + pair(256, 158, 58, 22, "round") + bi(moving(p("M196 262C190 330 194 396 214 446C228 400 232 330 226 268Z", F, K, 2.4) + l("M206 290Q202 360 214 420", D, 2.4, 0.4), sway(210, 262, 1.2, 4))) + bi(skin("M256 206C214 190 150 214 142 258C140 300 190 318 226 306C246 300 256 288 256 270Z", body, 2.2) + rep(9, (i) => {
        const x = 166 + i % 3 * 24, y = 240 + Math.floor(i / 3) * 20;
        return c(x, y, 2.4, K, N, 0, 0.6) + l("M" + x + " " + y + "q-12 " + (18 + i * 2) + " -22 " + (34 + i * 3), F, 1.8, 0.75);
      })) + nose(256, 212, 21) + lip(256, 298, 1.1) + detail(256, 396, 1.3),
      points: [[34, 458], [100, 446], [76, 330], [130, 260], [382, 260], [436, 330], [412, 446], [478, 458]]
    }),
    "Manatee": () => ({
      plate: swayed(skin("M196 420C150 440 132 480 150 520H362C380 480 362 440 316 420Z", tail, 2), 256, 430, 1.6, 4) + bi(swayed(skin("M126 300C82 316 50 362 50 418C96 426 140 398 160 356Z", fin, 2) + l("M70 404q10 6 20 2M92 396q10 6 20 0", F, 3, 0.7), 136, 310, 7, 3)) + sigil(256, 66, 1.1) + flesh(whole2([[256, 56], [170, 74], [112, 160], [98, 276], [128, 388], [190, 440], [256, 448]]), { shine: [170, 118, 48, 18, -40] }) + inside(rep(4, (i) => l("M" + (86 + i * 6) + " " + (330 + i * 28) + "Q256 " + (384 + i * 22) + " " + (426 - i * 6) + " " + (330 + i * 28), D, 5, 0.3)) + rep(16, (i) => c(120 + i * 73 % 280, 90 + i * 47 % 70, 3, F, N, 0, 0.5))) + mark(256, 116, 0.9) + pair(256, 176, 84, 19, "round") + swayed(rep(3, (i) => skin("M" + (300 + i * 14) + " 318C" + (340 + i * 24) + " " + (290 - i * 22) + " " + (390 + i * 18) + " " + (280 - i * 26) + " " + (430 + i * 10) + " " + (250 - i * 34) + "C" + (420 + i * 6) + " " + (300 - i * 20) + " " + (370 + i * 12) + " " + (330 - i * 14) + " " + (310 + i * 14) + " 336Z", A, 1.6)), 310, 322, 6, 2.6) + skin(through2(whole2([[256, 206], [196, 210], [156, 250], [158, 306], [204, 344], [256, 348]])), body, 2.2) + glimmer(208, 236, 24, 8, -24) + bi(e(230, 238, 8, 11, K) + rep(5, (i) => c(180 + i * 17 % 60, 272 + i * 11, 2.6, K, N, 0, 0.5) + l("M" + (180 + i * 17 % 60) + " " + (272 + i * 11) + "l-12 7", F, 1.6, 0.6))) + l("M256 262V292", K, 4, 0.7) + lip(256, 312, 1.5) + detail(256, 396, 1.3),
      points: [[66, 400], [96, 330], [130, 390], [180, 470], [332, 470], [382, 390], [416, 330], [446, 400]]
    }),
    "Sea Turtle": () => {
      const plates = [[256, 260, 1.15, 0], [256, 354, 1.05, 0], [176, 300, 0.95, 10], [336, 300, 0.95, -10], [190, 394, 0.8, 22], [322, 394, 0.8, -22]];
      return {
        plate: bi(swayed(skin("M178 212C120 164 46 160 -4 214C-14 268 2 330 30 372C48 322 96 296 160 300Z", fin, 2.4) + l("M168 230Q90 194 18 230M166 252Q90 234 16 282M160 274Q92 272 34 330", I, 1.6, 0.5) + rep(10, (i) => e(30 + i * 37 % 118, 214 + i * 23 % 84, 9, 6, F, N, 0, 0.34)) + trim("M160 206Q70 160 6 220", B), 176, 240, 8, 3.4) + swayed(skin("M176 420C126 430 92 464 88 508C134 514 176 490 200 452Z", fin, 2), 186, 430, 6, 3.4, 1)) + skin("M238 470L256 520L274 470Z", tail, 1.8) + flesh(whole2([[256, 176], [176, 196], [116, 272], [118, 370], [172, 454], [256, 492]]), { part: "shell", shine: [170, 236, 50, 15, -42] }) + inside(l(through2(whole2([[256, 194], [186, 212], [134, 280], [136, 364], [184, 438], [256, 472]])), I, 3, 0.8) + plates.map(([x, y, k, q]) => tr(x, y, p("M-44 0L-24 -40H24L44 0L24 40H-24Z", D, F, 3, 0.5) + p("M-26 0L-14 -24H14L26 0L14 24H-14Z", F, N, 0, 0.16), q, k)).join(""), "shell") + sigil(256, 34, 0.95) + flesh(whole2([[256, 30], [196, 44], [164, 98], [172, 164], [212, 212], [256, 222]]), { shine: [204, 72, 30, 13, -38] }) + inside(rep(12, (i) => e(176 + i * 53 % 162, 46 + i * 31 % 60, 12, 8, D, N, 0, 0.36))) + mark(256, 72, 0.65) + pair(256, 122, 48, 27, "round") + lip(256, 178, 1.25) + detail(256, 354, 0.9),
        points: [[6, 230], [30, 320], [70, 200], [104, 490], [408, 490], [442, 200], [482, 320], [506, 230]]
      };
    },
    "Leatherback": () => swimmer({
      hull: [[196, 250], [236, 172], [330, 142], [426, 184], [504, 300, 1], [430, 338], [330, 356], [240, 330]],
      back: swayed(skin("M300 176C286 96 232 34 150 10C150 82 196 156 262 214Z", fin, 2, 0.8), 280, 190, 6, 3.4, 1) + skin("M420 326C444 352 480 362 512 354C506 324 484 306 456 298Z", fin, 1.8),
      over: rep(5, (i) => l("M196 " + (238 + i * 20) + "Q320 " + (110 + i * 48) + " 512 " + (290 + i * 6), F, 5, 0.6) + l("M196 " + (246 + i * 20) + "Q320 " + (120 + i * 48) + " 512 " + (296 + i * 6), D, 4, 0.5)) + rep(24, (i) => c(220 + i * 47 % 250, 160 + i * 61 % 180, 2.6, F, N, 0, 0.6)),
      shine: [290, 172, 50, 11, 6],
      front: flesh([[40, 226], [70, 160], [140, 140], [206, 172], [232, 236], [210, 292], [140, 312], [72, 288]], { part: "head", shine: [122, 164, 32, 11, -20] }) + inside(rep(9, (i) => e(100 + i * 41 % 120, 156 + i * 29 % 60, 9, 6, F, N, 0, 0.5)), "head") + swayed(skin("M214 268C250 340 246 432 186 512C148 470 128 392 140 304Z", fin, 2.4) + l("M200 290Q216 380 180 480M176 300Q180 380 164 440", I, 1.6, 0.5) + trim("M218 290Q240 400 190 494", B), 190, 280, 8, 3.4) + p("M40 232L30 256L56 262Z", gloss, I, 1.6),
      eye: [112, 214, 27, 0],
      mouth: [74, 266, 1, 10],
      crown: [152, 148, 0.85, 8],
      mark: [346, 210, 0.9, 6],
      detail: [352, 296, 1.2, 0],
      points: [[166, 36], [220, 110], [240, 400], [196, 480], [330, 130], [420, 170], [488, 290], [500, 346]]
    }),
    "Dolphin": () => swimmer({
      hull: [[4, 236, 1], [58, 216], [106, 146], [196, 100], [300, 108], [390, 170], [446, 268], [470, 360], [446, 366], [396, 290], [320, 240], [230, 234], [150, 262], [84, 268], [34, 256]],
      back: flukes(456, 362, 1.05, 74) + skin("M262 108C270 62 300 32 344 24C330 56 334 92 352 132Z", fin, 2) + p("M0 456Q64 438 128 456T256 456T384 456T512 456V512H0Z", M, N, 0, 0.5) + l("M0 456Q64 438 128 456T256 456T384 456T512 456", F, 2.4, 0.6) + moving(dots([[420, 440, 6], [470, 420, 4], [386, 430, 4], [496, 446, 5]], F, 0.8), swim(0, -10, 2.6)),
      over: p("M0 262Q120 226 240 214T420 310L460 380L300 300L80 300Z", F, N, 0, V ? 0.1 : 0.5) + l("M150 190Q250 160 360 200T450 340", D, 7, 0.3),
      eye: [140, 188, 23, 0],
      mouth: [70, 240, 0.9, 4],
      crown: [170, 112, 0.9, -26],
      mark: [256, 150, 0.8, 8],
      detail: [356, 206, 0.9, 40],
      shine: [210, 122, 52, 11, -6],
      front: l("M12 240Q60 246 108 232", K, 3.4, 0.7) + swayed(skin("M206 222C206 276 232 316 280 336C286 298 280 262 262 230Z", fin, 2), 230, 228, 8, 2.6),
      points: [[330, 40], [240, 104], [380, 170], [430, 250], [440, 430], [494, 420], [264, 318], [110, 250]]
    }),
    "Orca": () => swimmer({
      hull: [[16, 262], [58, 184], [160, 140], [290, 150], [392, 200], [446, 256], [446, 276], [390, 318], [290, 356], [160, 368], [62, 338]],
      back: flukes(440, 266, 1.06, 0) + skin("M226 156C226 84 246 34 282 -4C300 44 312 100 336 172Z", tail, 2.2) + l("M262 140Q262 70 280 30", I, 1.4, 0.5),
      over: p("M0 100H480V262Q360 268 300 300T160 316Q80 316 0 288Z", K, N, 0, V ? 0.1 : 0.58) + p("M0 290Q80 320 160 318T300 302Q340 280 392 288Q350 330 290 380H0Z", F, N, 0, V ? 0.14 : 0.92) + p("M118 196C146 172 196 172 214 190C204 212 152 224 128 218C114 212 112 204 118 196Z", F, N, 0, 0.95) + p("M300 176Q330 170 356 196Q340 214 312 204Q300 192 300 176Z", F, N, 0, 0.45),
      eye: [104, 240, 19, 0],
      mouth: [58, 296, 1.05, 14],
      crown: [150, 148, 0.95, -14],
      mark: [262, 190, 0.75, 6],
      detail: [330, 324, 1],
      shine: [214, 162, 50, 9, -2],
      front: l("M30 284Q84 312 140 300", K, 3.4, 0.55) + swayed(skin("M168 316C160 380 184 432 236 456C254 410 250 356 234 318Z", tail, 2.2) + l("M190 330Q188 396 226 436", I, 1.4, 0.5), 200, 320, 6, 3),
      points: [[280, 20], [240, 90], [330, 160], [410, 216], [500, 200], [500, 330], [228, 444], [100, 340]]
    }),
    "Narwhal": () => {
      const tusk = "M64 252L-6 30L92 226Z";
      return swimmer({
        hull: [[34, 296], [62, 222], [146, 178], [276, 184], [388, 230], [446, 284], [446, 304], [388, 340], [276, 372], [146, 374], [58, 350]],
        back: flukes(440, 294, 0.98, -8) + skin(tusk, F, 2) + rep(9, (i) => l("M" + round(3 + i * 8.4) + " " + (64 + i * 21) + "q" + (10 + i) + " -1 " + (12 + i * 2) + " -14", K, 3, 0.5)),
        over: rep(30, (i) => e(110 + i * 59 % 330, 188 + i * 37 % 120, 5 + i % 4 * 2.4, 4 + i % 3 * 1.6, D, N, 0, 0.5)) + p("M20 330Q200 384 450 302V400H20Z", F, N, 0, V ? 0.1 : 0.4),
        eye: [120, 274, 24, 0],
        mouth: [70, 324, 1, 12],
        crown: [176, 186, 0.95, -4],
        mark: [262, 230, 0.8, 4],
        detail: [330, 318, 1],
        shine: [210, 204, 56, 11, -2],
        front: swayed(skin("M190 340C184 392 208 430 252 446C264 408 260 370 244 338Z", fin, 2), 218, 340, 7, 2.8),
        points: [[14, 60], [40, 150], [220, 184], [340, 208], [492, 230], [492, 350], [246, 436], [110, 368]]
      });
    },
    "Beluga": () => ({
      plate: swayed(skin("M220 440C190 458 176 486 184 520H328C336 486 322 458 292 440Z", tail, 2), 256, 450, 2, 4) + bi(swayed(skin("M126 330C80 336 40 370 22 420C70 440 132 424 164 388Z", fin, 2) + l("M124 346Q80 364 52 402", I, 1.4, 0.5), 140, 346, 8, 2.6)) + sigil(256, 48, 1.1) + flesh(whole2([[256, 40], [180, 54], [128, 118], [130, 196], [96, 272], [116, 384], [184, 450], [256, 458]]), { shine: [184, 100, 48, 19, -38] }) + inside(p(through2(whole2([[256, 300], [150, 296], [130, 380], [190, 460], [256, 466]])), F, N, 0, V ? 0.1 : 0.34) + l("M130 200Q190 232 256 226T382 200", D, 6, 0.22)) + mark(256, 100, 0.9) + pair(256, 212, 88, 25, "round") + skin(through2(whole2([[256, 222], [208, 228], [184, 258], [204, 292], [256, 300]])), body, 1.8) + l("M176 272Q256 326 336 272", K, 5) + lip(256, 254, 1) + bi(l("M176 272q-9 -3 -12 -12", K, 4)) + moving(tr(396, 116, c(0, 0, 26, N, F, 3, 0.8) + c(0, 0, 14, N, F, 2, 0.6)) + c(440, 62, 10, N, F, 2.4, 0.7), swim(4, -12, 4)) + detail(256, 384, 1.4),
      points: [[34, 410], [84, 380], [118, 280], [150, 440], [362, 440], [394, 280], [428, 380], [478, 410]]
    }),
    "Sperm Whale": () => swimmer({
      hull: [[8, 250], [18, 132], [96, 92], [232, 98], [342, 156], [430, 240], [446, 262], [446, 282], [400, 304], [300, 328], [180, 332], [110, 318], [30, 312]],
      back: flukes(442, 272, 1.04, -4) + rep(4, (i) => p("M" + (330 + i * 26) + " " + (158 + i * 22) + "q16 -18 26 6Z", tail, I, 1.6)) + skin("M44 304C90 350 170 372 238 354L252 324C190 330 110 316 60 292Z", body, 2),
      over: rep(12, (i) => l("M" + (150 + i * 47 % 280) + " " + (130 + i * 31 % 150) + "q26 6 52 0", D, 5, 0.34)) + rep(5, (i) => c(60 + i * 67 % 160, 130 + i * 43 % 110, 12 + i % 3 * 5, N, F, 3, 0.3)) + l("M14 200Q10 150 40 120", F, 7, 0.35),
      eye: [178, 288, 20, 0],
      mouth: [92, 330, 1, 8],
      crown: [150, 100, 1, -2],
      mark: [120, 190, 1.1, -4],
      detail: [310, 268, 1.1, 14],
      shine: [130, 116, 70, 13, -3],
      front: teeth([[62, 304, 5, 14], [80, 310, 5, 15], [98, 315, 5, 15], [116, 319, 5, 15], [134, 322, 5, 14], [152, 325, 5, 13]]) + swayed(skin("M236 318C236 364 258 400 302 416C312 380 306 346 288 314Z", fin, 2), 262, 318, 7, 3) + moving(l("M60 92Q30 60 4 60M66 90Q60 50 40 28M74 90Q86 54 80 24", I, 3, 0.7), swim(-3, -4, 3)),
      points: [[24, 150], [30, 280], [200, 100], [320, 146], [420, 226], [500, 200], [500, 344], [290, 402]]
    }),
    "Elephant Seal": () => ({
      plate: p("M0 456Q120 436 256 446T512 440V512H0Z", D, I, 1.6, 0.8) + flesh([[256, 220], [150, 252], [70, 350], [60, 452], [256, 484], [452, 452], [442, 350], [362, 252]], { part: "coat", shine: false }) + inside(rep(6, (i) => l("M" + (60 + i * 6) + " " + (330 + i * 24) + "Q256 " + (404 + i * 18) + " " + (452 - i * 6) + " " + (330 + i * 24), D, 6, 0.28)), "coat") + bi(swayed(skin("M112 402C62 402 26 430 12 472C62 484 126 476 162 448Z", fin, 2) + l("M112 418Q70 434 40 464", I, 1.4, 0.5), 134, 414, 5, 3)) + sigil(256, 58, 1.05) + flesh(whole2([[256, 50], [174, 66], [122, 140], [124, 230], [168, 302], [256, 320]]), { shine: [178, 104, 42, 16, -38] }) + mark(256, 104, 0.8) + pair(256, 166, 70, 29, "round") + bi(skin("M256 276C224 262 176 272 166 300C170 326 210 334 256 322Z", body, 2)) + swayed(skin("M256 150C222 160 206 200 200 248C190 300 206 340 238 346C262 348 270 330 264 312C290 324 316 312 316 276C314 226 298 164 256 150Z", body, 2.4) + rep(4, (i) => l("M" + (208 - i * 2) + " " + (214 + i * 26) + "Q250 " + (232 + i * 26) + " " + (302 + i * 3) + " " + (210 + i * 26), D, 4, 0.4)) + bi("") + e(236, 334, 9, 7, K) + glimmer(236, 190, 14, 24, 14), 256, 160, 2.4, 3.6) + lip(292, 322, 1) + whiskers(176, 296, 3, 70) + detail(256, 410, 1.4),
      points: [[32, 458], [100, 446], [78, 330], [126, 250], [386, 250], [434, 330], [412, 446], [480, 458]]
    })
  };
};

// art/species/legends.js
var legends = (kit) => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a: a2, V, animated, moving, sway, swim, loop, fade, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, water: water2, field, through: through2, whole: whole2, arc: arc2, taper: taper2, coil: coil2, eye, lip, pair, pi } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, face: face2, rep8 } = parts(kit);
  return {
    "Umibozu": () => {
      const dome = whole2([[256, 44], [160, 62], [100, 156], [82, 290], [48, 420], [20, 540], [256, 560]]), wave = (y, h, f, o, lag) => moving(p("M-40 " + y + "Q24 " + (y - h) + " 88 " + y + "T216 " + y + "T344 " + y + "T472 " + y + "T600 " + y + "V560H-40Z", f, I, 2, o), swim(18, 3, 6, lag));
      return {
        plate: light(256, 230, 250) + flesh(dome, { shine: [172, 124, 48, 20, -44] }) + inside(p("M0 0H512V560H0Z", K, N, 0, V ? 0 : 0.74) + bi(l("M110 170Q92 300 60 420", I, 8, 0.16))) + l(through2(dome), I, 2.4) + trim("M104 338Q256 384 408 338", B) + sigil(256, 54, 1.1) + mark(256, 118, 0.9) + bi(light(196, 216, 96) + c(196, 216, 45, "#fffdf0", F, 2.4)) + pair(256, 216, 60, 27, "round") + lip(256, 296, 1.3) + wave(396, 26, M, 0.96, 0) + moving(tr(396, 372, p("M-44 2H44L30 24H-32Z", gloss, F, 2) + l("M0 2V-64", F, 3) + p("M4 -62L36 -8H4Z", F, K, 1.4) + p("M-4 -54L-28 -8H-4Z", F, K, 1.4, 0.85) + light(0, -2, 26)), loop("rotate", "-5 396 392;6 396 392;-5 396 392", 4.4)) + wave(430, 22, D, 0.96, 2) + wave(468, 16, M, 0.9, 1) + detail(150, 460, 1.3),
        points: [[196, 172], [316, 172], [104, 180], [80, 330], [432, 330], [408, 180], [60, 402], [396, 312]]
      };
    },
    "Ghost Whale": () => {
      const spine = taper2([[196, 176], [300, 166], [392, 206], [452, 270], [486, 350]], 24, 8), bone = V ? "#d9f3ff" : F;
      return {
        plate: g(field(through2([[10, 260], [40, 160], [150, 106], [290, 110], [400, 170], [480, 300], [500, 380], [420, 330], [330, 372], [200, 400], [80, 370]]), 250, 246, 1.94, 1.1), "", 0.36) + rep(12, (i) => {
          const s = 0.02 + i / 12 * 0.94, [x, y] = spine.spot(s), k = 1 - s * 0.6;
          return tr(round(x), round(y), p("M-11 -9Q0 -4 11 -9L9 10Q0 6 -9 10Z", bone, K, 1.8) + p("M-3 -8L2 " + round(-30 * k) + "L5 -8Z", bone, K, 1.4), round(s * 58), k.toFixed(2));
        }) + rep(8, (i) => {
          const [x, y] = spine.spot(0.06 + i * 0.082), h = 170 - Math.abs(i - 2.4) * 17;
          return swayed(l("M" + round(x) + " " + round(y + 8) + "C" + round(x + 44) + " " + round(y + h * 0.36) + " " + round(x + 34) + " " + round(y + h * 0.8) + " " + round(x - 18) + " " + round(y + h), K, 13, 0.7) + l("M" + round(x) + " " + round(y + 8) + "C" + round(x + 44) + " " + round(y + h * 0.36) + " " + round(x + 34) + " " + round(y + h * 0.8) + " " + round(x - 18) + " " + round(y + h), bone, 8), round(x), round(y), 1.4, 5, i * 0.3);
        }) + tr(486, 352, swayed(p("M-8 0C16 -22 44 -40 74 -30C62 -8 40 8 18 14C34 34 40 60 26 84C4 70 -8 40 -10 10Z", bone, K, 2) + l("M4 0Q34 -22 62 -24M4 14Q22 40 24 68", D, 2, 0.5), 0, 0, 7, 3)) + tr(214, 330, swayed(rep(4, (i) => l("M0 0Q" + (-20 + i * 14) + " 40 " + (-34 + i * 24) + " " + (86 - Math.abs(i - 1) * 8), K, 11, 0.7) + l("M0 0Q" + (-20 + i * 14) + " 40 " + (-34 + i * 24) + " " + (86 - Math.abs(i - 1) * 8), bone, 6.4) + c(-10 + i * 8, 34, 5, bone, K, 1.4) + c(-22 + i * 16, 60, 4.4, bone, K, 1.4)), 0, 0, 7, 3.2)) + p("M26 306C80 356 164 366 224 326L214 302C160 328 90 318 44 282Z", bone, K, 2.4) + p("M4 262C20 172 90 110 172 116C224 120 250 160 244 210C240 250 214 268 180 268C130 276 70 286 24 290Z", bone, K, 2.6) + p("M20 262C60 250 110 246 150 252M40 214Q80 176 130 160", N, D, 4, 0.4) + e(158, 206, 43, 40, K, D, 2) + e(68, 232, 13, 8, K, N, 0, 0.8, -20) + bi("") + light(158, 206, 90) + eye(158, 206, 27, 1, "round") + rep(9, (i) => p("M" + (40 + i * 17) + " " + round(288 - i * 2) + "l5 14l6 -15Z", bone, K, 1.2)) + sigil(160, 120, 0.95, -2) + mark(104, 160, 0.7, -24) + lip(92, 320, 1.1, 8) + detail(300, 210, 1.2, 10) + moving(rep(5, (i) => light(120 + i * 80, 420 - i % 2 * 30, 22) + c(120 + i * 80, 420 - i % 2 * 30, 4, A)), swim(0, -14, 5)),
        points: [[120, 414], [200, 384], [280, 414], [360, 384], [440, 414], [250, 150], [370, 180], [520, 330]]
      };
    },
    "Charybdis": () => {
      const ring = (k, f, w, o, lag, s) => moving(l(through2(coil2(0, 0, 250 * k, 96 * k, 1.5, s, 34).map(([x, y]) => [256 + x, 268 + y * 0.82]), false), f, w, o), loop("rotate", "0 256 268;360 256 268", 26 - lag * 4, 0, ""));
      const tooth = (q, r2, h, w) => {
        const x = 256 + r2 * Math.cos(q * pi / 180), y = 268 + r2 * 0.84 * Math.sin(q * pi / 180);
        return tr(round(x), round(y), p("M-" + w + " -4Q-3 " + round(h * 0.5) + " 0 " + h + "Q3 " + round(h * 0.5) + " " + w + " -4Z", F, K, 1.8), round(q + 90));
      };
      const wall = arc2(256, 268, 248, 214, 0, 360, 25).slice(0, -1).map(([x, y], i) => [x + (i % 2 ? 8 : -8), y + (i % 3 ? 5 : -6)]);
      return {
        plate: flesh(wall, { shine: false }) + inside(rep(4, (i) => ring(1 - i * 0.02, i % 2 ? F : D, i % 2 ? 7 : 17, i % 2 ? 0.5 : 0.4, i, i * 90))) + e(256, 268, 172, 146, K, I, 3) + moving(rep(24, (i) => tooth(i * 15, 172, 48, 16)), loop("rotate", "0 256 268;-360 256 268", 40, 0, "")) + e(256, 268, 122, 104, D, N, 0, 0.7) + moving(rep(18, (i) => tooth(i * 20 + 7, 122, 30, 11)), loop("rotate", "0 256 268;360 256 268", 34, 0, "")) + light(256, 268, 130) + flesh(whole2([[256, 196], [206, 208], [176, 250], [182, 300], [216, 336], [256, 344]]), { part: "eye", shine: [214, 230, 24, 10, -36] }) + sigil(256, 202, 0.7) + pair(256, 256, 34, 25, "kraken", 4) + lip(256, 308, 1) + mark(256, 222, 0.45) + detail(256, 330, 0.5),
        points: rep8((i) => [round(256 + 214 * Math.cos((-112 + i * 45) * pi / 180)), round(268 + 182 * Math.sin((-112 + i * 45) * pi / 180))])
      };
    }
  };
};

// art/species/index.js
var families = [fish, sharks, deepfish, facing, eels, rays, cephalopods, jellies, crusts, reef, breathers, legends];

// art/shapes.js
var shapes_exports = {};
__export(shapes_exports, {
  arc: () => arc,
  box: () => box,
  coil: () => coil,
  membrane: () => membrane,
  seats: () => seats,
  taper: () => taper,
  through: () => through,
  trace: () => trace,
  whole: () => whole
});
var r = (value) => Math.round(value * 10) / 10;
function through(points, closed = true, pull = 1) {
  const n = points.length, at = (i) => points[closed ? (i + n) % n : Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + r(points[0][0]) + " " + r(points[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const out = (k) => from[2] ? from[k] + (to[k] - from[k]) / 3 : from[k] + (to[k] - before[k]) / 6 * pull;
    const into = (k) => to[2] ? to[k] - (to[k] - from[k]) / 3 : to[k] - (after[k] - from[k]) / 6 * pull;
    d += "C" + [out(0), out(1), into(0), into(1), to[0], to[1]].map(r).join(" ");
  }
  return d + (closed ? "Z" : "");
}
var whole = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y, sharp]) => [512 - x, y, sharp])];
var spline = (points, t) => {
  const at = (i2) => points[Math.min(Math.max(i2, 0), points.length - 1)], s = Math.min(t, points.length - 1 - 1e-6), i = Math.floor(s), u = s - i;
  return [0, 1].map((k) => {
    const [a2, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map((p) => p[k]);
    return 0.5 * (2 * b + (c - a2) * u + (2 * a2 - 5 * b + 4 * c - d) * u * u + (3 * b - a2 - 3 * c + d) * u ** 3);
  });
};
function taper(points, from, to = 1, { steps = 9, belly = 0 } = {}) {
  const end = points.length - 1, left = [], right = [], spot = (t) => spline(points, t * end);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = spot(t), [ax, ay] = spot(Math.max(t - 0.02, 0)), [bx, by] = spot(Math.min(t + 0.02, 1));
    const long = Math.hypot(bx - ax, by - ay) || 1, half = (from + (to - from) * t + belly * Math.sin(Math.PI * t)) / 2;
    left.push([x - (by - ay) / long * half, y + (bx - ax) / long * half]);
    right.unshift([x + (by - ay) / long * half, y - (bx - ax) / long * half]);
  }
  left[steps][2] = right[0][2] = to < 6;
  left[0][2] = right[steps][2] = true;
  return { outline: through([...left, ...right]), middle: through(points, false), spot };
}
function membrane([x0, y0], [x1, y1], tips, dip = 0.16) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, n = tips.length;
  let edge = "M" + r(x0) + " " + r(y0) + "L" + r(tips[0][0]) + " " + r(tips[0][1]), rays2 = "";
  for (let i = 1; i < n; i++) {
    const [ax, ay] = tips[i - 1], [bx, by] = tips[i], cx = (ax + bx) / 2, cy = (ay + by) / 2;
    edge += "Q" + r(cx + (mx - cx) * dip) + " " + r(cy + (my - cy) * dip) + " " + r(bx) + " " + r(by);
  }
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5, bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t, [tx, ty] = tips[i];
    rays2 += "M" + r(bx + (tx - bx) * 0.16) + " " + r(by + (ty - by) * 0.16) + "L" + r(bx + (tx - bx) * 0.9) + " " + r(by + (ty - by) * 0.9);
  }
  return { edge: edge + "L" + r(x1) + " " + r(y1) + "Z", rays: rays2 };
}
function seats(outline, from, to, shares, steps = 160) {
  const around = [...outline, ...outline, ...outline], middle = box(outline), long = [0];
  const line = Array.from({ length: steps + 1 }, (_, i) => spline(around, outline.length + from + (to - from) * i / steps));
  for (let i = 1; i <= steps; i++) long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return shares.map((share3) => {
    const want = long[steps] * share3, i = Math.min(Math.max(long.findIndex((x2) => x2 >= want), 1), steps), size = long[i] - long[i - 1], u = (want - long[i - 1]) / size;
    const [a2, b] = [line[i - 1], line[i]], x = a2[0] + (b[0] - a2[0]) * u, y = a2[1] + (b[1] - a2[1]) * u, dx = (a2[1] - b[1]) / size, dy = (b[0] - a2[0]) / size;
    const inward = Math.sign(dx * (middle.x - x) + dy * (middle.y - y)) || 1;
    return { x, y, dx: dx * inward, dy: dy * inward };
  });
}
function trace(path, steps = 8) {
  const line = [];
  let [x, y] = [0, 0];
  for (const [, kind, list] of path.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (list.match(/-?[\d.]+/g) || []).map(Number), size = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[kind];
    for (let i = 0; size && i < n.length; i += size) {
      const from = [x, y], part2 = kind === "H" ? [n[i], y] : kind === "V" ? [x, n[i]] : n.slice(i, i + size), curve = [from];
      for (let k = 0; k < part2.length; k += 2) curve.push([part2[k], part2[k + 1]]);
      for (let k = curve.length > 2 ? 1 : steps; k <= steps; k++) line.push(curve.length > 2 ? bend(curve, k / steps) : curve[1]);
      [x, y] = curve.at(-1);
    }
  }
  return line;
}
var bend = (points, t) => {
  while (points.length > 1) points = points.slice(1).map(([x, y], i) => [points[i][0] + (x - points[i][0]) * t, points[i][1] + (y - points[i][1]) * t]);
  return points[0];
};
var arc = (x, y, rx, ry, from, to, n) => Array.from({ length: n }, (_, i) => {
  const q = (from + (to - from) * (n > 1 ? i / (n - 1) : 0.5)) * Math.PI / 180;
  return [r(x + rx * Math.cos(q)), r(y + ry * Math.sin(q))];
});
var coil = (x, y, from, to, turns, start = 0, n = 26) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), q = (start + 360 * turns * t) * Math.PI / 180, s = from + (to - from) * t;
  return [r(x + s * Math.cos(q)), r(y + s * Math.sin(q))];
});
var box = (points) => {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return { x: x0 + w / 2, y: y0 + h / 2, x0, y0, w, h };
};

// art/extras.js
var across = (line, y) => {
  const at = [];
  line.forEach(([x1, y1], i) => {
    const [x2, y2] = line[(i + 1) % line.length];
    if (y1 <= y !== y2 <= y) at.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
  });
  return at.length ? [Math.min(...at), Math.max(...at)] : null;
};
var reach = (line, { x, y }, sx, sy) => line.reduce((far, [x1, y1], i) => {
  const [x2, y2] = line[(i + 1) % line.length], [a2, b] = [(x1 - x) * sy - (y1 - y) * sx, (x2 - x) * sy - (y2 - y) * sx];
  if (a2 <= 0 === b <= 0) return far;
  const u = a2 / (a2 - b);
  return Math.max(far, (x1 + (x2 - x1) * u - x) * sx + (y1 + (y2 - y1) * u - y) * sy);
}, 0);
var upright = (line) => line.map(([x, y]) => [y, x]);
var within = (line, x, y) => {
  const edges = across(line, y);
  return !!edges && edges[0] < x && x < edges[1];
};
var between = (low, x, high) => Math.min(Math.max(x, low), high);
function bodyOf(paths, eyes) {
  const mean = (k) => eyes.reduce((sum, at) => sum + at[k], 0) / eyes.length, [x, y] = [mean(0), mean(1)], xs = eyes.map((at) => at[0]);
  const lines = paths.map((path) => trace(path)), size = (line2) => {
    const b = box(line2);
    return b.w * b.h;
  }, far = (line2) => {
    const b = box(line2);
    return Math.hypot(b.x - x, b.y - y);
  };
  const around = lines.filter((line2) => within(line2, x, y));
  const line = around.length ? around.reduce((best, one) => size(one) < size(best) ? one : best) : lines.reduce((best, one) => far(one) < far(best) ? one : best);
  return { line, at: lines.indexOf(line), look: { y, from: Math.min(...eyes.map(([x2, , r2]) => x2 - r2 * 0.8)), to: Math.max(...eyes.map(([x2, , r2]) => x2 + r2 * 0.8)), faces: Math.max(...xs) - Math.min(...xs) > box(line).w * 0.2 } };
}
function extra({ fringe, tr, round }, kind, { line, look: { y, from, to, faces } }) {
  const b = box(line), k = between(0.72, Math.min(b.w, b.h) / 210, 1.25);
  if (faces) {
    const height = between(b.y0 + b.h * 0.22, y - 4, b.y0 + b.h * 0.7), inset = 14 * k;
    let [left, right] = across(line, height);
    if (y > b.y0) [left, right] = [Math.min(left, from), Math.max(right, to)];
    return fringe(round(left + inset), round(height), k) + tr(round(right - inset), round(height), fringe(0, 0, k), 0, "-1 1");
  }
  const turned = upright(line), at = (share3) => {
    const px2 = b.x0 + b.w * share3, [top, bottom2] = across(turned, px2);
    return [round(px2), top, bottom2];
  };
  if (kind === "Whiskers") {
    const [px2, , bottom2] = at(0.13);
    return fringe(px2 + 8, round(bottom2 - 8), k * 0.9, -22);
  }
  if (kind === "Bubbles") {
    const [px2, top] = at(0.05);
    return fringe(px2, round(top + 6), k);
  }
  if (kind === "Dish") {
    const [px2, top] = at(0.62);
    return tr(px2, round(top + 10), fringe(0, 0, k), 0, "-1 1");
  }
  const [px, , bottom] = at(0.36);
  return fringe(px, round(bottom - 12), k, -104);
}
function flank({ line, look: { faces } }) {
  const b = box(line);
  if (faces) {
    const points = [];
    for (let q = 20; q <= 160; q += 20) {
      const [sx, sy] = [Math.cos(q * Math.PI / 180), Math.sin(q * Math.PI / 180)], edge = reach(line, b, sx, sy) * 0.84;
      points.push([b.x + sx * edge, b.y + sy * edge]);
    }
    return through(points, false);
  }
  const turned = upright(line);
  return through([0.44, 0.56, 0.68, 0.8, 0.9].map((share3) => {
    const px = b.x0 + b.w * share3, [top, bottom] = across(turned, px);
    return [px, top + (bottom - top) * 0.58];
  }), false);
}

// art/engine.js
var v4Skins = { "Ink": { "bg0": "#080614", "bg1": "#150d2e", "c1": "#8b5cf6", "c2": "#5b21b6", "c3": "#c084fc", "core": "#e9d5ff", "stroke": "#a78bfa", "dark": "#26124d", "cheek": "#f472b6", "glow": "#9333ea" }, "Lagoon": { "bg0": "#041019", "bg1": "#08263a", "c1": "#22d3ee", "c2": "#0284c7", "c3": "#67e8f9", "core": "#cffafe", "stroke": "#38bdf8", "dark": "#083344", "cheek": "#fb7185", "glow": "#06b6d4" }, "Deep": { "bg0": "#040917", "bg1": "#0b1b3d", "c1": "#60a5fa", "c2": "#1d4ed8", "c3": "#818cf8", "core": "#dbeafe", "stroke": "#60a5fa", "dark": "#172554", "cheek": "#f472b6", "glow": "#3b82f6" }, "Coral": { "bg0": "#170a06", "bg1": "#331a12", "c1": "#ff8a5c", "c2": "#e5502a", "c3": "#ffc09f", "core": "#fff0e4", "stroke": "#ff9e78", "dark": "#5a1a0c", "cheek": "#f43f6e", "glow": "#f9683a" }, "Kelp": { "bg0": "#04130c", "bg1": "#092b1b", "c1": "#34d399", "c2": "#059669", "c3": "#6ee7b7", "core": "#d1fae5", "stroke": "#34d399", "dark": "#064e3b", "cheek": "#fda4af", "glow": "#10b981" }, "Bloom": { "bg0": "#140618", "bg1": "#2e0e38", "c1": "#e879f9", "c2": "#a21caf", "c3": "#f0abfc", "core": "#fae8ff", "stroke": "#e879f9", "dark": "#4a044e", "cheek": "#67e8f9", "glow": "#d946ef" }, "Abyss": { "bg0": "#04080c", "bg1": "#0c1c22", "c1": "#4f7f86", "c2": "#1f4a55", "c3": "#8fc4c4", "core": "#dff7f2", "stroke": "#84c5c6", "dark": "#082028", "cheek": "#fda4af", "glow": "#2f7f86" }, "Crimson": { "bg0": "#170407", "bg1": "#380811", "c1": "#f43f5e", "c2": "#9f1239", "c3": "#fb7185", "core": "#fecdd3", "stroke": "#fb7185", "dark": "#4c0519", "cheek": "#fbbf24", "glow": "#e11d48" }, "Slate": { "bg0": "#090d14", "bg1": "#1c2536", "c1": "#94a3b8", "c2": "#475569", "c3": "#cbd5e1", "core": "#f8fafc", "stroke": "#cbd5e1", "dark": "#1e293b", "cheek": "#93c5fd", "glow": "#64748b" }, "Gold": { "bg0": "#140e04", "bg1": "#332308", "c1": "#fbbf24", "c2": "#b45309", "c3": "#fde68a", "core": "#fef9c3", "stroke": "#fcd34d", "dark": "#451a03", "cheek": "#fb7185", "glow": "#f59e0b" }, "Pearl": { "bg0": "#10131c", "bg1": "#262c3d", "c1": "#e2e8f0", "c2": "#94a3b8", "c3": "#f8fafc", "core": "#ffffff", "stroke": "#f1f5f9", "dark": "#334155", "cheek": "#f9a8d4", "glow": "#cbd5e1" }, "Void Glass": { "bg0": "#03040a", "bg1": "#0b0f22", "c1": "#22d3ee", "c2": "#7c3aed", "c3": "#f472b6", "core": "#ffffff", "stroke": "#67e8f9", "dark": "#050712", "cheek": "#c084fc", "glow": "#38bdf8", "voidGlass": true } };
var palettes = Object.fromEntries(Object.entries(v4Skins).map(([name, x]) => [name, [x.stroke, x.c1, x.c2, x.dark, x.core]]));
var scenes = {
  Trench: ["#101735", "#131e47", "#050718"],
  "Coral Arch": ["#321326", "#411830", "#12060f"],
  Vents: ["#2c1513", "#3d1b18", "#100606"],
  Sunbeams: ["#0d3541", "#114958", "#04121c"],
  Bloom: ["#2a143b", "#371a51", "#0d0618"],
  Kelp: ["#0b3027", "#0e3f35", "#041210"],
  "Marine Snow": ["#1b2e42", "#223b53", "#070f1b"],
  Sonar: ["#093034", "#0b4144", "#041216"],
  Eclipse: ["#2e1120", "#3f1528", "#10050c"],
  Redacted: ["#281122", "#34152d", "#0f060d"],
  School: ["#0b2a47", "#0e375c", "#040e1c"],
  "Abyssal Plain": ["#1d1b41", "#252252", "#090818"]
};
function render(row, { active = true, animated = false, prefix = "s", cutout: cutout2 = false } = {}) {
  if (!/^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(prefix)) throw Error("SVG scope");
  const a2 = active, sp = row.species, V = row.skin === "Void Glass", K = "#060715", N = "none", black = "#03030d", pi = Math.PI;
  const [rim, core, mid, edge, fire] = palettes[row.skin], [sea2, near2, far] = scenes[row.backdrop];
  const wash = (hex2, gray) => "#" + [1, 3, 5].map((i) => Math.round(0.26 * parseInt(hex2.slice(i, i + 2), 16) + 0.74 * parseInt(gray.slice(i, i + 2), 16)).toString(16).padStart(2, "0")).join("");
  const I = a2 ? rim : wash(rim, "#53607a"), F = a2 ? fire : wash(fire, "#6a778c"), C = a2 ? core : wash(core, "#303855"), M = a2 ? mid : wash(mid, "#141c37"), D = a2 ? edge : wash(edge, "#090e1d");
  const B = row.skin === "Pearl" ? M : F;
  const J = V ? "#e4f5ff" : K;
  const round = Math.round, rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(""), id = (x) => prefix + "_" + x, u = (x) => "url(#" + id(x) + ")";
  const att = (f, s, w, o) => ' fill="' + f + '"' + (w ? ' stroke="' + s + '" stroke-width="' + w + '"' : "") + (o !== 1 ? ' opacity="' + o + '"' : "");
  const p = (d, f = K, s = N, w = 0, o = 1) => '<path d="' + d + '"' + att(f, s, w, o) + "/>";
  const l = (d, s = I, w = 2, o = 1) => p(d, N, s, w, o);
  const e = (x, y, rx, ry, f = K, s = N, w = 0, o = 1) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + att(f, s, w, o) + "/>";
  const c = (x, y, r2, f = K, s = N, w = 0, o = 1) => '<circle cx="' + x + '" cy="' + y + '" r="' + r2 + '"' + att(f, s, w, o) + "/>";
  const g = (b, t = "", o = 1, attrs = "") => "<g" + (t ? ' transform="' + t + '"' : "") + (o === 1 ? "" : ' opacity="' + o + '"') + attrs + ">" + b + "</g>";
  const tr = (x, y, b, angle = 0, scale = "") => g(b, "translate(" + x + " " + y + ")" + (angle ? " rotate(" + angle + ")" : "") + (scale ? " scale(" + scale + ")" : ""));
  const flip = (b) => g(b, "translate(512 0) scale(-1 1)"), bi = (b) => b + flip(b);
  const star = (x, y, r2, f = F) => tr(x, y, p("M0 -" + r2 + " Q1 -1 " + r2 + " 0 Q1 1 0 " + r2 + " Q-1 1 -" + r2 + " 0 Q-1 -1 0 -" + r2 + "Z", f));
  const fade = (lo, hi, dur, lag = 0) => animated ? '<animate attributeName="opacity" values="' + lo + ";" + hi + ";" + lo + '" dur="' + Math.round(10 * dur) / 10 + 's"' + (lag ? ' begin="-' + lag + 's"' : "") + ' repeatCount="indefinite"/>' : "";
  const ease = ' keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"';
  const loop = (type, values, s, lag = 0, timing = ease) => animated ? '<animateTransform attributeName="transform" type="' + type + '" values="' + values + '" dur="' + s + 's"' + (lag ? ' begin="-' + lag + 's"' : "") + ' repeatCount="indefinite"' + timing + "/>" : "";
  const swim = (dx, dy, s, lag) => loop("translate", "0 0;" + dx + " " + dy + ";0 0", s, lag);
  const sway = (x, y, deg, s, lag) => loop("rotate", [-deg, deg, -deg].map((q) => q + " " + x + " " + y).join(";"), s, lag);
  const moving = (b, m) => m ? g(m + b) : b;
  const blink = (b) => a2 ? moving(b, loop("scale", "1 1;1 1;1 .06;1 1;1 1", 6.2, 1.1, ' keyTimes="0;.93;.952;.978;1"')) : b;
  const swing = [];
  const limb = (b, j, x, y, deg, mirror = false) => {
    const q = a2 ? deg : deg * 0.6, s = Math.round((a2 ? 52 : 76) + j * 37 % 5 * 5) / 10, lag = Math.round(j * 8.3) / 10;
    swing[j] = mirror ? sway(512 - x, y, -q, s, lag) : sway(x, y, q, s, lag);
    return moving(b, sway(x, y, q, s, lag));
  };
  const shoulder = (d) => {
    const n = d.match(/-?[\d.]+/g).map(Number);
    return [round((n[0] + n[n.length - 2]) / 2), round((n[1] + n[n.length - 1]) / 2)];
  };
  const stops = (v) => v.map((z, i) => {
    let [f, o = 1, t = round(i * 100 / (v.length - 1))] = typeof z === "string" ? [z] : z;
    return '<stop offset="' + t + '%" stop-color="' + f + '"' + (o === 1 ? "" : ' stop-opacity="' + o + '"') + "/>";
  }).join("");
  const rad = (key, cs, x = 50, y = 50, r2 = 50) => '<radialGradient id="' + id(key) + '" cx="' + x + '%" cy="' + y + '%" r="' + r2 + '%">' + stops(cs) + (animated && a2 && key === "b" ? '<animate attributeName="cy" values="32%;29%;32%" dur="6s" repeatCount="indefinite"/>' : "") + "</radialGradient>";
  const lin = (key, cs, x = 0, y = 100) => '<linearGradient id="' + id(key) + '" x2="' + x + '%" y2="' + y + '%">' + stops(cs) + "</linearGradient>";
  const body = u("b"), fin = u("f"), tail = u("t"), halo = u("h"), glow = u("g"), lens = u("l"), water2 = u("w"), shade2 = u("s");
  const sk = v4Skins[row.skin];
  let common = ["Octo", "Squid", "Cuttle", "Jelly", "Nautilus", "Whale", "Sea Bunny"].includes(sp);
  const pulse = a2 ? "4.2" : "6.5";
  const glowFilter = (k, n, pct) => '<filter id="' + id(k) + '" x="-' + pct + '%" y="-' + pct + '%" width="' + (100 + 2 * pct) + '%" height="' + (100 + 2 * pct) + '%"><feGaussianBlur stdDeviation="' + n + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  const filter = (b, k) => g(b, "", 1, ' filter="' + u(k) + '"');
  const spark = (b) => filter(b, "spark"), soft = (b) => filter(b, "soft");
  const darkFilter = '<filter id="' + id("dark") + '" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="saturate" values="0.48"/><feComponentTransfer><feFuncR type="linear" slope="0.72"/><feFuncG type="linear" slope="0.72"/><feFuncB type="linear" slope="0.78"/></feComponentTransfer></filter>';
  const film = V ? ["#15728c", ["#40218c", 1, 62], "#0a0c22"] : [[sk.c1, 0.88], [sk.c2, 0.82, 65], [sk.dark, 0.95]];
  let defs = rad("b", V ? ["#1c2260", ["#0b0d26", 1, 55], "#03040c"] : [[sk.c3, 0.96], [sk.c1, 0.92, 48], [sk.dark, 0.98]], 42, 32, 68) + rad("b1", V ? [["#a5e4ff", 0.62], ["#22d3ee", 0.2, 52], ["#22d3ee", 0]] : [[sk.core, a2 ? 0.82 : 0.32], [sk.c1, 0]]) + rad("b2", [[sk.c3, a2 ? 0.72 : 0.28], [sk.c2, 0]]) + rad("b3", [[sk.glow, a2 ? 0.65 : 0.22], [sk.dark, 0]]) + lin("rim", V ? ["#f9ec9a", sk.stroke, sk.c3] : [sk.core, sk.stroke, sk.c3], 100, 100) + lin("f", film, 30, 95) + lin("t", film) + rad("h", [[F, 0.84], [C, 0.46, 26], [C, 0]]) + rad("g", [[C, 0.54], [M, 0.23, 53], [M, 0]]) + rad("l", [["#ffffff", 0.65], ["#ffffff", 0.21, 43], [I, 0]]) + rad("w", [near2, [sea2, 1, 55], far], 50, 42, 74) + glowFilter("soft", 8, 130) + glowFilter("spark", 3, 60) + (V ? '<filter id="' + id("corona") + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="17"/></filter>' + rad("haze", [["#f5d0fe", 0.5], ["#a78bfa", 0.26, 42], ["#7c3aed", 0]]) : "") + (a2 ? "" : darkFilter);
  const travel = (key, z, from, to) => animated ? '<animate attributeName="' + key + '" values="' + (z - from) + ";" + (z + to) + ";" + (z - from) + '" dur="' + pulse + 's" repeatCount="indefinite"/>' : "";
  function sky(x, y, k, ky) {
    const at = (dx, dy, r2, o) => c(x + round(dx * k), y + round(dy * ky), r2, "#ffffff", N, 0, o);
    const far2 = rep(72, (i) => {
      const dx = (i * 97 + i * i * 13) % 300 - 150, dy = (i * 61 + i * i * 29) % 260 - 130, face2 = Math.abs(dx) < 74 && dy > -22 && dy < 72;
      return face2 ? "" : at(dx, dy, i % 11 === 0 ? 3 : i % 3 === 0 ? 2 : 1.3, i % 4 === 0 ? 1 : 0.68);
    });
    return tr(x, y - round(18 * ky), e(0, 0, round(190 * k), round(46 * ky), u("haze")), -28) + far2;
  }
  function field(d, x = 256, y = 218, k = 1, ky = k, part2 = "mantle") {
    const clip = id(part2);
    defs += '<clipPath id="' + clip + '"><path d="' + d + '"/></clipPath>';
    const parts2 = [[206, 186, 108, 1, 1], [316, 242, 118, 2, 1], [248, 296, 104, 3, 1], [184, 264, 84, 2, 0.65], [294, 176, 76, 1, 0.55]];
    let blobs = parts2.map(([cx, cy, r2, b, z], i) => {
      let X = x + round(k * (cx - 256)), Y = y + round(ky * (cy - 218));
      const change = i === 0 ? travel("cx", X, round(k * 6), round(k * 16)) : i === 1 ? travel("cy", Y, round(ky * 8), round(ky * 16)) : "";
      return '<ellipse cx="' + X + '" cy="' + Y + '" rx="' + round(r2 * k) + '" ry="' + round(r2 * ky) + '" fill="' + u("b" + b) + '" opacity="' + z + '">' + change + "</ellipse>";
    }).join("");
    const corona = V ? g(p(d, u("rim"), u("rim"), 24), "", 0.95, ' filter="' + u("corona") + '"') : "";
    return corona + p(d, D) + p(d, body) + g(blobs + (V ? sky(x, y, k, ky) : ""), "", 1, ' clip-path="url(#' + clip + ')"') + l(d, u("rim"), V ? 3 : 2);
  }
  const light = (x, y, r2) => c(x, y, r2, halo);
  const dots = (pts, col = I, o = 1) => g(pts.map(([x, y, r2]) => c(x, y, r2, col)).join(""), "", o);
  const glimmer = (x, y, w, h, angle = -23) => tr(x, y, e(0, 0, w, h, lens) + e(-3, -1, round(w * 0.31), round(h * 0.25), F, N, 0, 0.38), angle);
  const linePoints = (x, y, dx, dy, n, s = 2) => rep(n, (i) => c(x + i * dx, y + i * dy, i % 3 === 0 ? s + 1 : s, I));
  const fish2 = (x, y, z) => tr(x, y, p("M-13 0Q-4 -8 7 -1L14 -5V5L7 1Q-5 7 -13 0Z", I), 0, z);
  function habitat() {
    let marks = "", dim = a2 ? 0.45 : 0.24;
    switch (row.backdrop) {
      case "Trench":
        marks = p("M0 0H57L83 123L53 197L96 331L53 413L92 512H0ZM512 0H457L435 83L464 153L421 305L437 410L412 512H512Z", black) + l("M57 0L83 123L53 197L96 331M457 0L435 83L464 153L421 305", I, 2, 0.24);
        break;
      case "Coral Arch":
        marks = p("M0 298Q68 157 140 308T274 512H0ZM512 261Q441 148 374 313T276 512H512Z", M, I, 1, 0.48) + l("M34 321Q76 202 100 310M47 337Q75 234 90 310M427 292Q459 210 478 306", C, 4, 0.53);
        break;
      case "Vents":
        marks = p("M0 512V371L20 389L37 272L69 265L94 423L128 456V512ZM512 512V346L476 326L457 386L431 371L401 512Z", D, I, 1) + e(53, 265, 45, 115, glow) + moving(l("M49 263C113 169 1 184 56 90M470 327C392 236 513 205 457 157", C, 8, 0.36), swim(4, -9, 5.4)) + moving(dots([[56, 243, 4], [64, 220, 3], [48, 171, 5], [459, 299, 4], [450, 273, 3], [473, 194, 3]]), swim(-3, -17, 6.6));
        break;
      case "Sunbeams":
        marks = moving(p("M0 0H112L18 429L0 434ZM154 0H223L55 512H4ZM309 0H337L125 512H65ZM428 0H512L276 438L218 437Z", I, N, 0, 0.25), fade(0.55, 1, 7)) + l("M0 31Q80 20 171 41T386 36T512 37M0 53Q103 42 174 57T321 55T512 46", F, 2, 0.45);
        break;
      case "Bloom":
        marks = [[51, 159, 1], [454, 83, 0.6], [402, 378, 1.4], [85, 411, 0.5], [471, 234, 0.9]].map(([x, y, s], i) => tr(x, y, moving(p("M-24 9A24 25 0 0 1 24 9Q0 3 -24 9", fin, I, 1) + l("M-11 7Q-16 19 -6 40M2 7Q14 24 3 53M11 7Q20 19 14 31", I, 2), swim(0, -11, 6 + i, i)), 14, s)).join("");
        break;
      case "Kelp":
        marks = bi(moving(p("M12 512Q-27 303 43 50Q13 258 44 388Q48 192 125 118Q57 292 73 455Q111 321 163 305Q105 382 93 512Z", M, I, 1, 0.69) + l("M63 462Q25 215 89 48M86 487Q85 323 139 245", C, 2, 0.53), sway(56, 540, 1.3, 8.4)));
        break;
      case "Marine Snow":
        marks = rep(68, (i) => c(5 + (179 * i + 23 * i * i) % 499, (i * 53 + i * i * 11) % 510, 1 + i % 4, I, N, 0, i % 5 === 0 ? 0.34 : 0.74));
        marks = moving(marks, swim(7, 16, 13));
        break;
      case "Sonar":
        marks = rep(5, (i) => moving(c(256, 470, 118 + i * 84, N, I, 2, 0.8 - i * 0.09), fade(0.35, 1, 4.6, i * 0.5))) + dots([[74, 118, 5], [438, 96, 4], [462, 214, 6], [40, 250, 4], [400, 54, 3]], C);
        break;
      case "Eclipse":
        dim = 0.86;
        marks = e(256, 250, 250, 250, glow) + c(256, 250, 206, sk.bg0) + moving(c(256, 250, 214, N, C, 18, 0.28) + c(256, 250, 209, N, F, 3, 0.8) + p("M66 160A210 210 0 0 1 412 108Q246 -22 66 160Z", F, N, 0, 0.9), fade(0.7, 1, 6));
        break;
      case "Redacted":
        marks = rep(8, (i) => moving(p("M" + (i % 2 === 0 ? 0 : 320) + " " + (60 + i * 50) + "h" + (i % 2 === 0 ? [128, 74, 150, 58][i / 2] : 215) + "v" + (i % 3 ? 14 : 9) + "h-" + (i % 2 === 0 ? [128, 74, 150, 58][i / 2] : 215) + "Z", M), loop("translate", i % 2 === 0 ? "0 0;0 0;-14 0;0 0" : "0 0;0 0;14 0;0 0", 5.3, Math.round(i * 7) / 10, ' keyTimes="0;.9;.95;1"'))) + l("M14 85H108M381 231H512M0 421H93M409 376H509", I, 2);
        break;
      case "School": {
        const shoal = (from, x) => rep(8, (n) => {
          const i = from + n;
          return fish2(x(i), 58 + i * 49 % 360, 0.45 + 0.25 * (i % 4));
        });
        marks = moving(shoal(0, (i) => 23 + i * 23 % 88), swim(16, -5, 9)) + moving(shoal(8, (i) => 391 + i * 71 % 103), swim(-13, 6, 11, 3));
        break;
      }
      default:
        marks = p("M0 360Q205 298 512 387V512H0Z", D) + rep(5, (i) => l("M0 " + (359 + i * 29) + "Q188 " + (320 + i * 18) + " 512 " + (384 + i * 28), I, 1, 0.65)) + g(linePoints(8, 383, 13, 1, 38, 1) + fade(0.35, 1, 4.2), "", 0.6);
    }
    return p("M0 0H512V512H0Z", water2) + e(256, 245, 297, 324, glow, N, 0, a2 ? 0.45 : 0.22) + g(marks, "", dim);
  }
  const iris = row.eyes, mood = row.brow, emotion = row.mouth;
  function lidCode() {
    return { Almond: "M-17 -2Q0 13 17 -2", Void: "M-17 1Q0 12 17 1", Ember: "M-12 0L0 4L12 0", Lens: "M-20 0H20M0 -3V3", Diamonds: "M-18 0L0 5L18 0L0 -5Z", Static: "M-16 -3H16M-13 3H13", Redacted: "M-24 -5L24 0", Eclipse: "M-21 0Q0 15 21 0", Slit: "M-23 0L0 8L23 0", W: "M-20 0Q-10 12 0 2Q10 12 20 0", Trio: "M-15 0Q0 10 15 0M-8 -12Q0 -6 8 -12", Rings: "M-21 2Q0 12 21 2M-13 9Q0 16 13 9" }[iris];
  }
  function pupil() {
    switch (iris) {
      case "Almond":
        return e(0, 0, 17, 20, "#050710", V ? I : D, 2) + c(-5, -7, 6, "#ffffff") + c(6, 6, 3, F, N, 0, 0.9);
      case "Void":
        return spark(c(0, 0, 19, "#030408", F, 2.5));
      case "Eclipse":
        return c(0, 0, 19, "#04060d", F, 2) + spark(c(0, 0, 12, N, sk.c3, 3)) + c(0, 0, 7, "#030408");
      case "Rings":
        return c(0, 0, 19, "#050710", I, 2) + c(0, 0, 12, N, F, 2.4) + c(0, 0, 5, sk.c3);
      case "Ember":
        return c(0, 0, 18, "#07050a") + spark(c(0, 0, 9, F)) + c(0, 0, 4, "#ffffff");
      case "W":
        return c(0, 0, 18, F, "#050710", 2.5) + l("M-10 -3L-5 6L0 -4L5 6L10 -3", "#050710", 3.2);
      case "Lens":
        return c(0, 0, 19, "#050710", F, 2) + p("M0 -13L11 -6.5V6.5L0 13L-11 6.5V-6.5Z", N, F, 1.6) + l("M0 -13L8 1M11 -6.5L3 8M11 6.5L-5 6M0 13L-8 -1M-11 6.5L-3 -8M-11 -6.5L5 -6", sk.c3, 1.4) + c(0, 0, 4.5, "#ffffff");
      case "Diamonds":
        return p("M0 -19L16 0L0 19L-16 0Z", "#050710", F, 2) + spark(p("M0 -9L8 0L0 9L-8 0Z", F));
      case "Slit":
        return c(0, 0, 18, sk.c3, "#050710", 2.5) + e(0, 0, 4, 14, "#050710");
      case "Static":
        return c(0, 0, 18, "#050710", F, 2) + l("M-10 -9H-2M3 -9H9M-13 -3H3M8 -3H12", F, 2.2) + l("M-9 3H-6M-1 3H13", sk.c3, 2.4) + l("M-11 9H5", F, 2.2);
      case "Trio":
        return tri(0, 3, 15);
      case "Redacted":
        return bar(0, 0, 33, 15);
    }
    throw Error("Unknown eye type");
  }
  function tri(x, y, r2) {
    return c(x, y, r2, "#050710", F, 1.8) + e(x - 3, y - 4, 3, 4, "#ffffff");
  }
  function bar(x, y, d, h) {
    return tr(x, y, p("M" + (4 - d) + " -" + h + "H" + (d - 4) + "q4 0 4 4V" + (h - 4) + "q0 4 -4 4H" + (4 - d) + "q-4 0 -4 -4V" + (4 - h) + "q0 -4 4 -4Z", "#04050a", F, 1.5) + (animated && a2 ? moving(p("M-2 -" + (h - 4) + "H2V" + (h - 4) + "H-2Z", F, N, 0, 0.7), loop("translate", "-" + (d - 8) + " 0;" + (d - 8) + " 0;-" + (d - 8) + " 0", 3.8)) : ""));
  }
  function arch(hand, kind) {
    const severe = kind === "kraken";
    let path = mood === "Still" ? "" : mood === "Angry" ? "M-20 -30L18 -19" : mood === "Lift" ? "M-16 -26Q-6 -34 11 -29" : hand === 1 ? "M-17 -19L16 -28" : "M-16 -28Q2 -32 15 -24";
    if (severe) path = { Still: "M-28 -31L24 -14", Lift: "M-30 -32Q-4 -27 25 -13", Angry: "M-30 -36L24 -10", Curious: hand === 1 ? "M-27 -34L21 -16" : "M-28 -32L23 -11" }[mood];
    if (!path) return "";
    return g(l(path, J, severe ? 7 : mood === "Angry" ? 4.5 : 3.5), "scale(" + hand + " 1)");
  }
  function eye(x, y, r2, hand = 1, kind = "round", tilt = 0, paired = false) {
    const k = r2 / 22;
    let [sx, sy] = { squid: [0.94, 1.12], jelly: [0.94, 0.98], cuttle: [1.07, 0.99], whale: [1.06, 0.93], serpent: [1.06, 0.96], ray: [1.05, 0.92], angler: [1.17, 1.17], shell: [1.15, 1.15], siren: [0.96, 1] }[kind] || [1, 1];
    const angle = round(tilt * 0.48);
    let b = "";
    if (kind === "angler") b = e(0, 0, 32, 31, K, C, 2) + c(0, 0, 27, M, I, 1);
    if (kind === "shell") b = e(0, 0, 32, 30, D, I, 2) + e(0, 0, 27, 26, M, C, 2);
    if (!a2) {
      b += l(lidCode(), K, 7) + l(lidCode(), I, 3, 0.86);
    } else {
      if (!paired && iris === "Trio") b += blink(tri(-11, 7, 10) + tri(11, 7, 10) + tri(0, -12, 9));
      else if (!paired && iris === "Redacted") b += bar(0, 0, kind === "whale" ? 40 : 45, kind === "whale" ? 15 : 14);
      else b += blink(pupil());
    }
    if (kind === "siren" && iris !== "Redacted" && mood === "Still") b += l("M-16 -25Q0 -31 16 -25", J, 3);
    if (kind === "serpent" && mood === "Still") b += l("M-21 -22Q-1 -32 17 -20", D, 4);
    if (kind === "whale") b += l("M-22 23Q7 40 49 18", I, 2);
    b += arch(hand, kind);
    const dx = paired ? 0 : { Still: 0, Angry: -1, Lift: 1, Curious: -3 }[mood];
    return tr(x + dx, y, b, angle, [(k * sx).toFixed(3), (k * sy).toFixed(3)].join(" "));
  }
  function pair(x, y, sep, r2, kind, tilt = 0) {
    const off = mood === "Curious" ? 3 : 0, k = r2 / 22;
    const warm = common && mood !== "Angry" && a2;
    const blush = warm ? spark(e(x - sep - 15, y + 24 - off, 15, 8, sk.cheek, N, 0, 0.28) + e(x + sep + 15, y + 24 + off, 15, 8, sk.cheek, N, 0, 0.28)) : "";
    if (a2 && iris === "Redacted") {
      const theta = { Still: 0, Lift: 1, Angry: -2, Curious: 4 }[mood];
      const severe = kind === "kraken" ? tr(-sep, 0, arch(1, kind)) + tr(sep, 0, arch(-1, kind)) : "";
      return blush + tr(x, y, bar(0, 0, sep + round(30 * k), round(17 * k)) + severe, theta);
    }
    const third = !a2 || iris !== "Trio" ? "" : animated ? tr(x, y - round(24 * k), blink(tri(0, 0, round(13 * k)))) : tri(x, y - round(24 * k), round(13 * k));
    return blush + eye(x - sep, y - off, r2, 1, kind, tilt, true) + eye(x + sep, y + off, r2, -1, kind, -tilt, true) + third;
  }
  function lip(x, y, k = 1, theta = 0) {
    let b = { Quiet: "", Level: l("M-12 1H12", J, 4), Smirk: l("M-18 0Q0 9 21 -5", J, 4), Hush: e(0, 1, 5, 8, K, J, V ? 2 : 0), Fangs: p("M-22 -3Q0 4 22 -3Q0 23 -22 -3", K, J, V ? 2 : 0) + p("M-14 0L-10 8L-6 1M7 1L10 8L14 0", F), Hook: l("M-8 -3Q4 10 13 -3L13 -7", J, 4) }[emotion];
    return tr(x, y, b, theta, k);
  }
  function mark(x, y, k = 1, theta = 0) {
    const m = row.markings;
    if (m === "None") return "";
    let z = "";
    if (m === "Chromatophores") z = dots([[-21, 0, 8], [-46, -12, 5], [-11, 21, 4], [30, 6, 11], [50, -7, 4], [42, 16, 4], [4, -18, 7]], B, 0.56);
    if (m === "Freckles") z = dots([[-39, 6, 6.4], [-19, -11, 6], [-30, -8, 3.8], [38, 7, 6.8], [20, -9, 5], [27, 5, 3.8]], B);
    if (m === "Starfield") z = star(0, 0, 11, B) + dots([[-49, 7, 3], [45, -3, 3], [-11, 19, 2], [26, 4, 2], [-19, 2, 3]], B) + star(17, -15, 5, B);
    if (m === "Comet") z = p("M-36 16Q-11 -19 50 -18Q8 -7 -18 17Z", row.skin === "Pearl" ? B : I) + c(-31, 14, 8, B);
    if (m === "Chevron") z = l("M-42 -12L0 6L42 -12M-30 7L0 20L30 7", B, 4, 0.8);
    return tr(x, y, z, theta, k) + "";
  }
  function detail(x, y, scale = 1, angle = 0) {
    const b = { None: "", Crescent: p("M7 -17A17 17 0 1 0 7 17A21 21 0 0 1 7 -17Z", F), Scallop: l("M-31 0Q-24 15 -16 0Q-8 15 0 0Q8 15 16 0Q25 15 33 0", F), Speckle: dots([[-27, 0, 2], [-8, -4, 4], [6, 3, 2], [19, -4, 3], [28, 2, 2]], F), Barnacles: c(-13, 4, 6, N, F, 2) + c(0, -4, 5, N, F, 2) + c(10, 4, 3, N, F, 2), Prism: p("M-13 0L0 -13L14 0L0 13Z", N, F, 2) + c(0, 0, 3, F) }[row.torso];
    return tr(x, y, g(b, "", 0.8), angle, scale);
  }
  function sigil(x, y, k = 1, theta = 0) {
    const q = row.crown;
    let z = "";
    if (q === "Spines") z = rep(5, (i) => {
      let d = i - 2;
      return tr(d * 21, Math.abs(d) * 4, p("M-9 5L0 -" + (46 - Math.abs(d) * 8) + "L9 5Z", fin, I, 1), d * 10);
    });
    if (q === "Lotus") z = rep(5, (i) => tr(0, 0, p("M0 4Q-19 -13 0 -35Q18 -14 0 4Z", fin, I, 1), (i - 2) * 33));
    if (q === "Diadem") z = p("M-60 12L-48 -19L-25 -2L0 -30L26 -2L48 -19L60 12Q0 22 -60 12Z", fin, F, 2.4) + c(-48, -21, 4, F) + c(48, -21, 4, F) + star(0, -31, 12);
    if (q === "Orbit") z = e(0, -26, 66, 13, N, I, 3, 0.9) + c(46, -35, 7, F) + c(-36, -15, 4, I);
    if (q === "Comet") z = l("M-58 -6Q-34 -25 -12 -30", F, 3, 0.6) + l("M-40 -4Q-24 -19 -8 -25", I, 2, 0.7) + star(0, -31, 17);
    return tr(x, y, z, theta, k);
  }
  function fringe(x, y, k = 1, theta = 0) {
    let q = row.appendage, b = "";
    if (q === "Frill") b = p("M9 0Q-19 -46 -48 -39L-38 -14L-58 -14L-40 12L-55 30L1 46Z", fin, I, 2) + l("M-5 6L-38 -12M-3 23L-34 23", I, 1);
    if (q === "Fins") b = p("M14 2L-63 -27Q-57 1 -30 14L7 23Z", fin, I, 2);
    if (q === "Whiskers") b = l("M5 0Q-64 -9 -55 61M0 7Q-45 16 -43 95", I, 2, 0.83) + c(-43, 97, 3, F);
    if (q === "Bubbles") b = c(-32, -29, 10, N, I, 2) + c(-54, -73, 4, I) + c(-43, -48, 3, I);
    if (q === "Dish") b = l("M4 5L-27 -35", I, 3) + p("M-54 -29Q-20 -17 -17 -61Z", fin, I, 2) + star(-45, -62, 7);
    return tr(x, y, b, theta, k);
  }
  function shimmer() {
    if (row.fx === "None") return "";
    const spots = sp === "Hammerhead" ? [[241, 212, 1], [-61, 212, 0.9], [158, 214, 0.75], [22, 204, 1.05], [-42, 238, 0.7], [222, 238, 0.8], [-2, 232, 0.6], [182, 232, 0.62], [136, 226, 0.85], [44, 228, 0.72], [-78, 220, 0.5], [258, 220, 0.5], [66, 216, 0.55], [114, 216, 0.5]] : [[200, 206, 1], [-20, 210, 0.9], [158, 214, 0.75], [22, 204, 1.05], [-52, 226, 0.7], [232, 224, 0.8], [-4, 232, 0.6], [180, 232, 0.62], [136, 226, 0.85], [44, 228, 0.72], [-36, 196, 0.55], [216, 190, 0.5], [10, 186, 0.5], [170, 186, 0.55]];
    const one = {
      Diamond: (z) => light(0, 0, 30) + p("M0 -17L12 -3L0 17L-12 -3Z", F, I, 1) + l("M-12 -3H12M-4 -3L0 17L4 -3", I, 1.2),
      Sparks: (z) => light(0, 0, 15) + l("M-10 0H8", F, 4) + c(16, 0, 2.2, F),
      Plankton: (z) => light(0, 0, 17) + c(0, 0, 5, F, I, 1.5)
    }[row.fx];
    return g(spots.slice(0, { Diamond: 4, Sparks: 9, Plankton: 14 }[row.fx]).map(([q, r2, z], i) => tr(round(256 + r2 * Math.cos(q * pi / 180)), round(250 + r2 * Math.sin(q * pi / 180)), moving(one(z), swim(i % 2 ? 5 : -5, -7, 5 + i % 4, i * 0.7)), row.fx === "Sparks" ? q : 0, z)).join("") + fade(0.55, 1, 5), "", 0.92);
  }
  function lights(points2) {
    const order = [2, 5, 0, 7, 4, 1, 6, 3], glow2 = row.glints > 3 ? 2.5 : 3;
    return !a2 ? "" : order.slice(0, row.glints).map((j, i) => {
      const [x, y] = points2[j], r2 = Math.round((i === 0 ? 12 : 9) * ({ 3: 1.2, 5: 1.45, 8: 1.75 }[row.glints] || 1));
      if (!animated) return g(light(x, y, round(r2 * glow2)) + spark(star(x, y, r2, "#fffdf5") + c(x, y, 3, "#ffffff")), "", 1, ' data-light="1"');
      const twinkle = loop("scale", ".78;1.2;.78", 2 + i * 0.3, i * 0.45);
      return moving(tr(x, y, g(light(0, 0, round(r2 * glow2)) + fade(0.5, 1, 2 + i * 0.3, i * 0.45)) + g(twinkle + spark(star(0, 0, r2, "#fffdf5") + c(0, 0, 3, "#ffffff")))), swing[j] || "");
    }).join("");
  }
  function trim(path, ink2 = I, wide = 1) {
    const line = (col, w, dash, o, cap = "") => '<path d="' + path + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-dasharray="' + dash + '"' + cap + ' opacity="' + o + '"/>', flat = ' stroke-linecap="butt"';
    switch (row.arms) {
      case "Suckers":
        return line(ink2, 9, ".1 19", 0.72) + line(D, 3.6, ".1 19", 0.8);
      case "Spots":
        return line(ink2, 4.6, ".1 11", 0.7);
      case "Stripes":
        return line(ink2, 10.5 * wide, "4.4 12.6", 0.64, flat);
      case "Scales":
        return line(ink2, 8 * wide, "1.9 5.1", 0.74, flat);
    }
    return l(path, I, 1, 0.45);
  }
  const skin = (d, fill2 = body, w = 2) => p(d, fill2, I, w);
  const gloss = V ? tail : body;
  const illuminated = (i) => a2 && [2, 5, 0, 7, 4, 1, 6, 3].indexOf(i) < row.glints;
  function ribbon(d, t, i) {
    return p(d, tail, illuminated(i) ? F : I, illuminated(i) ? 2 : 1) + trim(t) + (illuminated(i) ? l(t, "#ffffff", 2, 0.58) : "");
  }
  function fan(xs, deg) {
    const side = (right) => xs.map(([d, t], i) => limb(ribbon(d, t, right ? 7 - i : i), right ? 7 - i : i, ...shoulder(d), deg, right)).join("");
    return side(false) + flip(side(true));
  }
  let plate = "", points = [];
  if (sp === "Kraken") {
    const arms = [
      ["M159 254C51 277 87 397 -17 409L-12 459C121 451 88 323 190 304Z", "M156 276C73 310 96 423 0 432"],
      ["M173 268C78 321 157 456 39 503L-34 532V537H39C176 519 106 349 213 302Z", "M180 284C98 351 174 460 42 520L-30 553"],
      ["M195 279C178 383 208 441 135 522H167C248 433 192 378 235 310Z", "M212 297C174 410 241 415 150 525"],
      ["M220 283C241 375 189 424 214 526H235C219 449 260 383 254 288Z", "M237 307C243 396 202 444 224 521"]
    ];
    const shell = "M112 230C98 159 138 91 217 79Q256 73 295 79C380 94 412 160 400 230C390 298 336 318 298 328Q256 355 214 328C160 313 122 287 112 230Z";
    plate = fan(arms, 2.1) + bi(fringe(131, 166, 1, -10)) + (row.crown === "Spines" ? rep(4, (i) => tr(256 + (i - 1.5) * 46, 92 + Math.abs(i - 1.5) * 9, p("M-15 12L0 -86L15 12Z", fin, I, 2), (i - 1.5) * 17)) : "") + rep(5, (i) => tr(256 + (i - 2) * 43, 94 + Math.abs(i - 2) * 10, p("M-20 12L-3 -" + (73 - Math.abs(i - 2) * 12) + "L21 10Z", fin, I, 2) + l("M-3 -33L6 5", C, 2), (i - 2) * 17)) + field(shell, 256, 213, 1.12, 1.22) + bi(p("M112 202Q129 275 198 309Q140 285 112 202", I, N, 0, 0.46) + l("M128 199Q128 139 187 108", I, 2, 0.43)) + glimmer(198, 132, 78, 33, -26) + (row.crown === "Spines" ? "" : sigil(256, { Orbit: 98, Comet: 92 }[row.crown] || 104, 1.3)) + mark(259, 163, 1.07) + bi(p("M128 180Q169 182 235 217Q186 215 128 180", D, N, 0, 0.38) + l("M139 210L122 200M146 220L129 214", I, 2, 0.58)) + pair(256, 232, 53, 25, "kraken", -3) + lip(256, 284, 1.1) + detail(336, 284, 1.05, -40);
    points = [[42, 403], [124, 384], [204, 382], [237, 413], [275, 413], [308, 382], [388, 384], [470, 403]];
  }
  if (sp === "Octo") {
    const limbs = [
      ["M148 274C43 292 52 422 -16 366L-8 398C82 452 79 323 184 302Z", "M163 289C66 306 72 436 0 389"],
      ["M166 279C81 316 182 450 55 457C-1 460 14 391 52 418C28 414 25 451 57 442C139 417 50 326 144 266Z", "M155 272C66 344 161 418 63 451"],
      ["M176 273C106 340 251 417 100 526H137C275 426 149 341 215 298Z", "M191 288C131 339 263 425 121 523"],
      ["M214 286C169 381 283 435 194 530L223 526C296 439 201 378 252 292Z", "M228 303C188 390 286 438 208 525"]
    ];
    const head = { Still: "M103 194C106 107 163 61 246 62C336 54 400 116 402 200C403 282 336 328 259 327C170 337 94 284 103 194Z", Angry: "M103 173Q124 79 246 62Q384 67 405 186C424 309 319 321 248 325C169 334 79 297 103 173Z", Lift: "M102 203C101 127 146 64 244 60C334 55 403 126 403 226C403 285 332 321 251 324C149 327 94 276 102 203Z", Curious: "M86 227C77 107 170 66 247 62C354 56 395 139 391 209C389 268 349 319 239 326C162 333 96 288 86 227Z" }[mood];
    plate = fan(limbs, 2.4) + bi(fringe(116, 192, 0.97)) + sigil(245, 71, 1.2, -6) + field(head, 244, 203, 1.19, 1.22) + l("M118 167Q130 99 204 79M294 311Q360 293 385 247", I, 2, 0.43) + glimmer(189, 112, 70, 34, -25) + mark(260, 155, 1, 5) + pair(245, 225, 48, 23, "octo", 0) + lip(245, 272, 1.08) + detail(316, 282, 1.2, -30);
    points = [[54, 387], [103, 409], [191, 396], [235, 395], [276, 395], [321, 396], [409, 409], [458, 387]];
  }
  if (sp === "Squid") {
    let t = "";
    for (let i = 0; i < 8; i++) {
      const d = i - 3.5, x = round(254 + d * 18), end = round(241 + d * 51), k = round(d * 9);
      const over = Math.max(0, x + 22 - 324);
      t += limb(ribbon("M" + (x - over) + " " + (289 - 2 * over) + (over ? "L" + x + " 289" : "") + "Q" + (x + 33 + k) + " 392 " + (end - 15) + " 530H" + (end + 3) + "Q" + (x + 66 + k) + " 383 " + (x + 22 - over) + " " + (282 - 2 * over) + "Z", "M" + (x + 11) + " 304Q" + (x + 52 + k) + " 393 " + (end - 5) + " 521", i), i, x + 11, 292, 1.7);
      const q = [0.6, 0.43, 0.53, 0.34, 0.48, 0.64, 0.39, 0.55][i], q0 = (1 - q) * (1 - q), q1 = 2 * q * (1 - q), q2 = q * q;
      points.push([round(q0 * (x + 11) + q1 * (x + 52 + k) + q2 * (end - 5)), round(q0 * 304 + q1 * 393 + q2 * 521)]);
    }
    plate = t + fringe(186, 262, 0.95, -14) + flip(fringe(176, 256, 0.95, -14)) + moving(skin("M267 76Q185 67 61 216Q127 187 220 207M281 77Q389 68 452 169Q364 150 320 187Z", fin) + l("M71 210Q179 134 220 138M78 211L191 164M328 138L440 165M315 106Q384 122 432 154", I, 1, 0.53), sway(268, 140, 1.2, 5.8)) + sigil(281, row.crown === "Orbit" || row.crown === "Comet" ? 48 : 62, 1, 5) + field("M282 42C226 34 187 142 174 216C158 306 220 339 257 336C304 333 340 298 338 215C335 145 329 56 282 42Z", 256, 204, 0.78, 1.29) + p("M283 48Q209 138 192 239Q202 100 283 48", I, N, 0, 0.21) + glimmer(251, 109, 57, 23, -57) + mark(264, 171, 0.75, -13) + pair(248, 237, 38, 20, "squid", 7) + lip(246, 280, 0.92, -5) + detail(294, 120, 0.95, 68);
  }
  if (sp === "Cuttle") {
    const mantle = "M100 221C103 124 201 91 272 104C341 112 412 142 418 228Q420 318 280 326Q123 335 100 221Z";
    const b = "M256 115Q199 56 167 113Q95 80 91 150Q9 160 62 212Q3 277 87 287Q67 348 156 335Q207 343 256 298Z";
    const arms = rep(4, (i) => {
      let x = 133 + i * 31, y = 492 - i * 27, f = 42 + i * 49;
      return moving(skin("M" + x + " 279C" + (x - 69) + " 349 " + (f + 50) + " " + (y - 48) + " " + f + " " + y + "Q" + (f + 42) + " " + (y - 6) + " " + (f + 49) + " " + (y - 49) + "L" + (x + 37) + " 287Z", tail, 1) + trim("M" + (x + 17) + " 296C" + (x - 42) + " 354 " + (f + 66) + " " + (y - 64) + " " + (f + 20) + " " + (y - 16), I, 1.2), sway(x + 18, 283, a2 ? 3.2 : 2, 5.2 + i * 0.5, i * 0.9));
    });
    plate = bi(arms) + bi(skin(b, tail, 2) + l("M77 238L121 225M67 183L126 203M116 124L145 154M188 105L206 138M118 309L142 286", I, 2, 0.57)) + bi(fringe(76, 250, 1.05, 8)) + sigil(250, 99, 1.2, -2) + field(mantle, 255, 222, 1.26, 1.08) + glimmer(199, 143, 69, 24, -19) + mark(260, 166, 0.97) + l("M130 193Q209 117 356 155", I, 2, 0.35) + pair(253, 237, 76, 26, "cuttle", -1) + lip(253, 284, 1.1) + detail(340, 296, 1.15, -20) + "";
    points = [[67, 181], [93, 290], [139, 318], [222, 316], [290, 316], [373, 318], [419, 290], [445, 181]];
  }
  if (sp === "Jelly") {
    let trails = "";
    for (let i = 0; i < 8; i++) {
      let x = 95 + i * 43, w = round(24 * Math.sin(i * 2)), s = round(26 * Math.cos(i * 3));
      let d = "M" + x + " 247C" + (x + w - 10) + " 327 " + (x + 72 + w) + " 341 " + (x + w + 18) + " 416Q" + (x - 26 + w) + " 473 " + (x + 36 + s) + " 536";
      trails += limb(l(d, illuminated(i) ? F : C, 3, 0.75) + trim(d, B), i, x, 247, 2.3);
      const q = [0.84, 0.62, 0.94, 0.52, 0.82, 0.99, 0.69, 0.88][i], q0 = (1 - q) ** 3, q1 = 3 * q * (1 - q) ** 2, q2 = 3 * q * q * (1 - q), q3 = q ** 3;
      points.push([round(q0 * x + q1 * (x + w - 10) + q2 * (x + 72 + w) + q3 * (x + w + 18)), round(q0 * 247 + q1 * 327 + q2 * 341 + q3 * 416)]);
    }
    const skirt = "M59 249Q73 192 119 195C171 168 352 168 420 204Q450 220 454 253Q400 295 349 268Q298 310 245 269Q191 299 143 269Q91 292 59 249";
    plate = tr(0, 0, trails + rep(4, (i) => tr(143 + i * 59, 230, moving(skin("M-11 0Q-35 54 -12 99Q21 152 -25 181Q-54 226 6 284Q-22 218 18 189Q53 164 8 87Q-8 49 23 0Z", tail, 1), sway(6, 0, 2.6, 6.4 + i * 0.6, i * 1.3)), i % 2 === 0 ? 7 : -9))) + skin(skirt, fin, 1) + sigil(241, 84, 1.28, -9) + bi(fringe(86, 216, 1.05, 4)) + g(field("M58 249C67 127 157 75 250 76C365 71 434 132 455 252Q427 280 394 242Q355 291 319 247Q277 280 236 252Q196 282 160 244Q127 281 96 240Q72 261 58 249Z", 254, 186, 1.45, 0.94), "", 0.95) + bi(l("M245 84Q113 131 97 237M248 88Q180 116 160 240M252 85Q229 183 236 180", I, 2, 0.39)) + glimmer(184, 124, 83, 29) + mark(255, 141, 0.92) + e(256, 214, 92, 44, glow) + pair(255, 207, 47, 23, "jelly") + lip(255, 242, 0.86) + detail(366, 196, 1.15, -16);
  }
  if (sp === "Nautilus") {
    const shell = "M146 289C124 175 170 73 290 71C450 68 511 248 430 350Q359 447 204 388Z";
    const curl = "M404 344C480 210 361 80 250 135C136 196 214 350 311 309C383 278 348 176 280 204C237 219 252 275 287 265Q314 254 296 239";
    const t = rep(6, (i) => {
      let x = 152 + i * 11, y = 320 + i * 16, z = 13 + i * 39;
      return moving(skin("M" + x + " 299Q" + (x - 7) + " " + y + " " + z + " " + (375 + i * 25) + "Q" + (x + 12) + " " + (y + 41) + " " + (x + 14) + " 302Z", tail, 1), sway(x + 7, 300, a2 ? 3.4 : 2, 4.6 + i * 0.4, i * 0.7));
    });
    plate = sigil(291, 78, 1.05, 5) + (V ? field(shell, 306, 232, 1.32, 1.36, "shell") : skin(shell)) + p("M152 262Q151 79 305 73Q241 81 216 219Z", fin, N, 0, 0.53) + l(curl, D, 20, 0.66) + l(curl, I, 3) + l("M221 164L199 101M250 135L250 78M305 123L322 75M358 139L395 106M406 186L442 158M425 235L465 224M400 341L418 366M220 270L277 262M215 216L261 222M258 153L276 201M320 140L319 205M386 185L337 223M415 246L347 253M372 351L323 303M290 309L283 389", I, 2, 0.52) + trim("M181 199C214 44 455 83 450 248C448 314 403 376 326 394") + glimmer(299, 112, 75, 24, 5) + t + fringe(114, 226, 1.08, { Frill: 36, Fins: 40, Dish: 10 }[row.appendage] || 0) + field("M271 297Q269 251 221 217C135 170 63 232 71 327Q121 303 161 348Q197 386 281 364Z", 174, 288, 0.86, 0.82) + skin("M60 289C80 151 260 156 278 290Q225 247 202 233Q139 197 60 289Z", fin) + mark(166, 210, 0.79, -10) + spark(e(131, 300, 11, 6, sk.cheek, N, 0, a2 ? 0.3 : 0.14)) + eye(158, 274, 25, 1, "shell") + lip(107, 300, 0.75, 9) + detail(230, 332, 1.2, 14) + l("M106 309C19 347 28 219 -6 214M131 318C87 398 53 359 24 445", I, 2);
    points = [[193, 146], [255, 98], [311, 94], [398, 137], [451, 232], [411, 340], [339, 387], [235, 357]];
  }
  if (sp === "Angler") {
    const jaw = "M79 221Q117 154 180 142C279 113 368 152 404 239Q397 360 265 397Q106 438 58 359L161 340Q193 334 205 303Q131 323 61 289Z";
    plate = moving(skin("M340 213Q444 259 480 160Q505 218 481 271Q506 298 472 355Q422 264 332 328Z", fin) + l("M392 264Q453 247 480 202M394 273L479 272M395 283L469 318", I, 2, 0.5), sway(350, 270, 3.2, 3.6)) + skin("M242 165L299 95L313 152L356 105L347 189L390 167L366 237Z", fin) + sigil(178, 146, 1.05, -14) + fringe(...{ Frill: [226, 398, 1.15, -84], Fins: [226, 402, 1.25, -88], Whiskers: [112, 410, 0.86, -62], Bubbles: [88, 262, 1, 0], Dish: [372, 178, 1.05, 96] }[row.appendage] || [0, 0]) + moving(l("M254 174C230 -28 62 22 75 135", M, 12) + l("M250 151C205 -9 67 39 75 135", I, 2) + light(75, 139, 84) + light(75, 139, 43) + soft(c(75, 139, 15, F)) + c(72, 135, 7, a2 ? "#fffeee" : D), sway(254, 176, 2.4, 5.6)) + field(jaw, 235, 258, 1.32, 1.31) + trim("M108 211Q227 95 353 194Q476 311 266 385", B) + l("M269 200Q319 228 285 278M283 188Q343 222 308 281M301 188Q360 224 327 267", K, 5, 0.68) + skin("M350 251Q345 304 434 338Q338 354 304 295Z", fin, 1) + glimmer(186, 160, 56, 23, -19) + mark(196, 374, 0.95, -8) + eye(211, 210, 34, 1, "angler", -23) + p("M72 286Q137 306 212 289Q165 362 66 356Z", K) + rep(6, (i) => tr(80 + i * 20, 290 + round(8 * Math.sin(i * 0.6)), p("M-6 0L0 " + (i % 2 ? 19 : 34) + "L7 0Z", F), i * 3 - 8)) + rep(5, (i) => tr(77 + i * 22, 351 - round(3 * i + i * i), p("M-6 0L-1 -" + (i % 2 ? 15 : 27) + "L7 0Z", I), i * 4)) + l("M63 287Q127 317 216 288M56 358Q156 355 200 313", I, 3) + l({ Quiet: "M206 293L215 288", Level: "M206 293L231 292", Smirk: "M206 293Q225 290 235 273", Hush: "M206 293Q220 303 222 290Z", Fangs: "M206 293L227 284L220 306Z", Hook: "M206 293Q224 301 224 281" }[emotion], D, 4) + detail(292, 366, 1.3, -26);
    points = [[107, 212], [165, 169], [238, 147], [308, 167], [351, 194], [390, 250], [357, 333], [270, 383]];
  }
  if (sp === "Whale") {
    const wh = "M44 279C33 184 164 137 297 196C350 221 396 257 433 190C386 177 368 130 394 76Q426 151 454 148Q491 132 507 137Q493 204 459 208C453 327 349 402 180 382C102 374 46 333 44 279Z";
    plate = sigil(199, 184, 1.4, -4) + (row.appendage === "Whiskers" ? "" : row.appendage === "Bubbles" ? fringe(76, 238, 1.15) : fringe(318, 216, 1.3, { Frill: 58, Fins: 64, Dish: 34 }[row.appendage] || 0)) + field(wh, 224, 286, 1.55, 0.95) + (row.appendage === "Whiskers" ? fringe(74, 304, 0.86, -14) : "") + p("M44 298Q166 359 334 300Q393 283 438 226Q416 360 281 375Q94 406 44 298", fin) + l("M46 300Q169 356 322 304T450 194", I, 2, 0.78) + rep(5, (i) => l("M" + (85 + i * 37) + " " + (323 + round(8 * Math.sin(0.7 * i))) + "q31 " + (40 + i * 4) + " " + (68 + i * 9) + " " + (38 - i), I, 1, 0.52)) + trim("M55 260Q99 151 254 196Q421 269 447 186", B) + glimmer(130, 202, 61, 23, -11) + mark(274, 241, 0.94, 12) + spark(e(169, 284, 13, 7, sk.cheek, N, 0, a2 ? 0.26 : 0.14)) + eye(188, 261, 23, 1, "whale") + lip(92, 292, 1.3, 16) + detail(150, 342, 1.3, 9) + moving(skin("M281 291C330 319 381 370 327 459Q280 392 235 357Q224 324 248 316", fin, 1) + l("M252 323Q318 366 327 443M270 320Q328 362 331 404", I, 2, 0.39), sway(262, 304, 3, 5.2)) + l("M141 179Q132 128 115 104M159 174Q164 120 207 87", I, 2, 0.72) + moving(dots([[85, 83, 5], [121, 122, 4], [147, 71, 7], [200, 89, 4], [206, 65, 2], [156, 107, 3]]), swim(0, -9, 4.2));
    points = [[66, 244], [124, 198], [183, 187], [259, 198], [325, 220], [390, 226], [433, 196], [453, 159]];
  }
  if (sp === "Siren") {
    const hair = "M257 65C153 39 92 141 99 271Q108 382 20 511L8 528H159L169 519Q238 457 257 318Z";
    const face2 = "M150 151Q256 51 362 151L356 238C344 285 293 326 256 330Q195 318 156 246Z";
    const wind = "M255 67Q225 111 191 160Q201 280 130 354Q161 299 124 196Q86 303 51 413Q69 288 80 182Q99 72 255 67Z";
    plate = bi(moving(skin(hair, fin, 1) + l("M159 112Q119 203 137 334Q139 414 85 481", C, 2), sway(236, 90, 0.7, 7.4))) + sigil(256, 75, 1.06) + skin("M212 256Q234 370 164 387Q70 409 44 527H468Q435 406 349 387Q278 365 300 256Z", body, 1) + p("M209 276Q244 344 212 365Q262 384 301 365Q278 344 301 276Z", D, N, 0, 0.5) + field(face2, 256, 219, 0.74, 0.98) + bi(moving(skin(wind, fin, 1) + p("M217 79Q133 155 165 258Q125 180 150 128Q187 89 217 79", D) + l("M234 80Q137 189 167 273M201 92C72 155 187 343 46 495", I, 1, 0.72) + trim("M138 136C96 206 140 314 82 419", B), sway(236, 80, 0.8, 6.1, 1.4))) + bi(fringe(...{ Whiskers: [122, 122, 1.3, 8], Bubbles: [94, 250, 1.5, 0], Dish: [150, 92, 1.2, 0] }[row.appendage] || [147, 224, 1, -8])) + glimmer(161, 106, 56, 16, -34) + mark(256, 160, 0.66) + pair(256, 220, 42, 20, "siren", 2) + lip(256, 276, 0.75) + p("M256 104L249 129L256 137L263 129Z", F) + bi(l("M138 259L138 312M148 302Q154 372 110 420", I, 1) + p("M138 304Q147 319 138 326Q129 319 138 304Z", F) + l("M151 397Q207 462 256 450M155 391Q202 424 256 425", I, 2, 0.71) + l("M123 439L153 479M126 427L142 448", M, 3)) + detail(256, 392, 1.4) + light(256, 448, 59) + soft(p("M256 428L244 448L256 469L268 448Z", F));
    points = [[111, 289], [117, 344], [137, 313], [196, 433], [316, 433], [375, 313], [395, 344], [401, 289]];
  }
  if (sp === "Nessie") {
    const neck = "M54 466C49 327 275 406 257 306Q248 275 196 236C101 151 200 66 278 88Q339 92 360 142L427 158Q456 174 416 202Q385 221 317 218C315 266 412 284 372 386Q345 462 254 488Z";
    const ridge = "M54 428Q42 362 102 365Q122 317 161 359Q197 317 221 345Q252 316 187 299L232 284L158 261L198 239Q81 208 133 194Q74 165 129 162Q80 117 171 133Q139 77 208 106L191 62L246 95Q236 189 291 276Q326 370 54 428Z";
    plate = skin("M-18 449Q41 337 103 441Q164 365 239 452Q367 378 405 414Q451 345 543 411V546H-18Z", fin, 1) + skin(ridge, fin, 1) + sigil(256, 90, 1.1, -5) + (row.appendage === "Dish" ? fringe(212, 106, 1.15, 6) : row.appendage === "Bubbles" ? tr(424, 176, fringe(0, 0, 1.05), 0, "-1 1") : tr(322, 262, fringe(0, 0, 1.05), row.appendage === "Whiskers" ? -24 : 0, "-1 1")) + field(neck, 301, 166, 0.84, 0.75) + p("M293 220C294 277 374 315 336 378Q314 438 237 469Q336 459 371 387C412 291 312 258 317 218Z", fin) + l("M297 240Q308 303 332 321M307 279L341 273M319 295L358 294M331 321L372 314M337 348L375 343M336 371L368 374", I, 2, 0.56) + trim("M236 109C150 138 178 201 211 235Q355 341 161 398Q102 419 98 447", B) + skin("M227 150Q190 146 130 103Q127 166 209 177Q151 217 134 180Q184 238 247 174", fin, 1) + mark(270, 116, 0.63, 1) + glimmer(231, 108, 41, 12, -12) + eye(290, 168, 24, 1, "serpent", -8) + c(414, 172, 4, J) + l({ Quiet: "M386 200Q405 199 427 187", Smirk: "M343 194Q387 220 429 185", Hush: "M392 205Q402 216 410 202Q402 194 392 205Z", Level: "M352 199L403 197L428 188", Hook: "M362 198Q403 214 426 188L422 184", Fangs: "M350 196Q381 204 425 187" }[emotion], J, 3) + (emotion === "Fangs" ? p("M374 198L380 211L385 196M393 197L398 205L404 192", F) : "") + detail(290, 336, 1.35, 65) + p("M0 427Q68 401 138 432T263 437Q397 391 512 423V512H0Z", water2) + (animated ? p("M0 511H512V530H0Z", sk.bg0) : "") + l("M0 427Q68 401 138 432T263 437Q397 391 512 423", I, 2, 0.5) + moving(l("M32 468Q94 451 131 467M342 456Q419 431 498 470M174 485Q209 472 287 486", I, 2, 0.5), swim(13, 2, 6.8));
    points = [[200, 134], [198, 214], [250, 283], [260, 326], [216, 383], [160, 395], [118, 411], [357, 351]];
  }
  if (sp === "Phantom Ray") {
    const wing = "M256 163Q192 197 147 168C77 126 38 38 15 44C6 125 28 238 72 282Q94 326 165 340Q205 344 256 420Z";
    const veil = "M21 69Q65 248 168 246L234 313L249 392C139 283 41 370 21 69Z";
    const beat = (m) => sway(256, 418, m ? 1.2 : -1.2, 5.8);
    for (let j = 0; j < 8; j++) swing[j] = beat(j > 3);
    plate = moving(skin("M234 305Q274 381 260 428T246 527L252 527Q247 477 265 431T282 304Z", fin, 1), sway(258, 306, 3.4, 4.8)) + bi(moving(skin(wing) + p(veil, fin, I, 1) + p("M28 84Q139 233 228 195Q161 241 93 214Q59 185 28 84", D, N, 0, 0.62) + l("M45 186Q111 308 209 266M68 238Q110 310 186 293M92 280Q143 318 174 311", I, 1, 0.67) + trim("M35 96Q105 241 218 204", B) + glimmer(91, 169, 46, 14, 45), beat(false))) + bi(fringe(...{ Bubbles: [124, 170, 1, 12], Dish: [124, 168, 1, 4] }[row.appendage] || [150, 330, 1.05, -34])) + sigil(256, 150, 1.05) + field("M256 126C216 210 155 200 154 255Q219 280 256 377Q293 280 358 255C357 200 296 210 256 126Z", 256, 248, 0.86, 1.1) + bi(tr(-9, -17, skin("M242 226C173 210 211 141 166 111Q160 212 127 227Q193 223 209 246Z", fin, 1) + l("M179 160Q181 204 205 222", I, 2))) + light(256, 222, 34) + p("M256 210L263 221L256 233L249 221Z", F) + pair(256, 253, 61, 25, "ray", -12) + mark(256, 190, 0.74) + lip(256, 290, 0.9) + detail(112, 266, 1.35, 38);
    points = [[57, 155], [98, 185], [140, 203], [202, 207], [310, 207], [372, 203], [414, 185], [455, 155]];
  }
  if (sp === "Traveler") {
    const gold = "#e7b665", pale = "#ffedbb", bronze = "#79472b", night = "#141225", ink2 = "#080916";
    defs += lin("br", [["#80583a", 1], ["#ffebae", 1, 23], ["#cb8442", 1, 42], ["#72422e", 1, 59], ["#e5ac57", 1, 80], ["#ffdfa3", 1]], 81, 92) + rad("glass", [[sk.dark, 0.12], [sk.c1, 0.08, 61], [sk.c3, 0.4, 88], [sk.core, 0.91]], 48, 47, 56) + lin("cloak", [["#0b091a", 1], [D, 1, 55], [C, 1, 92], I], 33, 100);
    defs += lin("ether", [[night, 0.67], [ink2, 0.11, 38], [C, 0.04, 60], [night, 0.5]], 12, 100);
    const brass = u("br"), silk = u("cloak");
    const hood = "M105 237C89 144 142 63 250 61C350 57 421 130 408 238C403 301 356 356 256 362C175 363 115 313 105 237Z";
    const face2 = "M132 221C132 151 184 109 256 109C332 109 381 154 380 225C379 294 319 325 256 325C191 325 133 294 132 221Z";
    const sail = "M320 344C408 328 439 248 512 281L512 351C435 327 425 432 322 408Z";
    const shoulder2 = "M34 533Q71 423 177 370L256 394L335 370Q446 425 478 533Z";
    const visor = "M121 213C121 116 191 90 256 90C325 90 391 126 391 213C391 299 335 339 256 339C173 339 121 291 121 213Z";
    const chip = p("M100 177Q78 173 70 192V244Q84 257 106 248L114 231V192Z", brass, pale, 2) + p("M78 188H97L99 236H76Z", night, gold, 2) + l("M82 196V222M89 195V230", gold, 2);
    const cloak = p(shoulder2, silk, I, 2) + bi(p("M48 513Q117 413 185 404L223 467Q159 437 48 513Z", fin, I, 1, 0.64) + l("M97 503Q140 460 195 460M167 463L123 515", I, 2, 0.51) + "") + p("M135 321Q160 361 358 313L379 376L341 416Q256 457 153 402L120 348Z", fin, I, 2) + p("M125 337Q222 399 375 328L359 376Q233 420 135 371Z", silk, I, 1) + trim("M138 352Q226 400 366 344", B, 1.3) + l("M135 374Q224 412 356 362M171 403L254 451L336 409", pale, 2, 0.98);
    const compass = p("M256 416L286 451L256 486L226 451Z", brass, pale, 2) + p("M256 423L279 451L256 478L233 451Z", night, bronze, 2) + light(256, 451, 27) + star(256, 451, 17, pale) + c(256, 451, 4, C) + bi(l("M117 495Q153 463 203 469L245 512M189 447L222 485", gold, 2, 0.66)) + detail(388, 452, 1.3, 30);
    const track = tr(
      256,
      204,
      e(0, 0, 218, 54, N, gold, 1.5, 0.7) + e(0, 0, 214, 47, N, I, 1, 0.54) + rep(4, (i) => tr(i % 2 === 0 ? -185 : 185, i < 2 ? -28 : 28, c(0, 0, 3, pale))) + light(202, -22, 27) + star(202, -22, 12, pale),
      -21
    );
    plate = track + bi(fringe(106, 186, 1.08, -8)) + g(sway(322, 378, 1.6, 4.9) + p(sail, fin, I, 2) + l("M350 372C439 358 443 284 521 300M390 379Q464 300 522 337", F, 2, 0.65)) + cloak + compass + sigil(256, 69, 1.03) + bi(chip) + p(hood, brass, pale, 2.5) + p("M113 206C105 109 179 72 251 70C162 83 119 151 113 206Z", pale) + p("M111 257Q235 439 399 267Q356 368 237 357Q143 344 111 257Z", bronze, N, 0, 0.58) + p(visor, ink2, pale, 3) + field(face2, 256, 221, 0.95, 0.94) + bi(p("M132 235Q141 291 209 310Q165 286 132 235Z", I, N, 0, 0.52)) + p(visor, u("ether")) + p("M126 212C136 111 214 88 273 95Q357 101 381 173Q278 96 126 212Z", F, N, 0, 0.1) + p("M173 130Q200 107 232 109L160 215L144 199Z M245 109L254 105L173 218L170 209Z", "#fff", N, 0, 0.093) + l("M173 276Q256 348 350 266", F, 1, 0.26) + dots([[172, 176, 2], [201, 134, 3], [209, 140, 2], [338, 185, 2], [191, 263, 2], [318, 275, 2]], F, 0.68) + mark(256, 164, 0.76) + pair(256, 226, 49, 24, "traveler") + lip(256, 276, 0.86) + p(visor, u("glass"), I, 1) + p("M360 165Q398 242 357 277Q382 224 360 165Z", pale, N, 0, 0.43) + star(337, 163, 6, pale) + star(161, 229, 4) + l("M140 183Q154 124 219 110", pale, 4, 0.81) + l("M151 184Q157 163 169 152M314 314Q368 298 376 239", F, 3, 0.68) + glimmer(179, 142, 55, 19, -38) + p("M240 84L256 65L272 84L256 105Z", night, pale, 2) + star(256, 85, 13, pale) + bi(dots([[121, 166, 3], [156, 108, 3], [194, 84, 3], [113, 219, 3], [137, 284, 3], [174, 325, 3]], pale)) + l("M141 343Q206 389 345 345M102 418L125 404", gold, 3, 0.85);
    points = [[121, 166], [156, 108], [194, 84], [113, 219], [399, 219], [318, 84], [356, 108], [391, 166]];
  }
  if (sp === "Crab") {
    const legs = [
      ["M128 312C97 319 59 323 34 338C18 350 11 373 4 399C25 380 38 364 57 356C83 346 114 343 143 334Z", "M132 323C97 332 57 335 40 349C25 361 16 379 8 393"],
      ["M143 327C114 336 85 349 68 366C51 384 44 411 34 443C57 418 72 398 91 384C114 370 145 360 172 347Z", "M153 338C120 349 91 362 77 377C60 396 49 417 40 434"],
      ["M176 338C153 351 126 369 113 390C101 411 99 436 95 464C116 438 128 417 145 400C165 381 191 368 210 353Z", "M191 347C163 362 139 380 127 398C113 418 105 438 99 456"],
      ["M212 347C197 362 180 381 175 402C169 424 176 448 182 474C197 448 201 425 212 409C223 388 238 372 249 356Z", "M227 353C208 370 195 390 192 407C184 428 184 448 184 466"]
    ];
    const shell = "M256 220C324 214 386 238 409 276C421 296 411 316 394 331C360 364 310 380 256 380C202 380 152 364 118 331C101 316 91 296 103 276C126 238 188 214 256 220Z";
    const arm = "M166 308C120 320 62 316 56 278C54 260 62 246 74 230", stalk = "M222 240C213 222 209 206 208 186L190 186C188 210 191 230 198 244Z";
    const claw = (lag) => skin("M-14 78C-52 64 -68 16 -53 -24C-42 -55 -12 -74 20 -71C2 -56 -7 -38 -4 -17Q3 -3 18 3L42 18C46 46 26 72 -14 78Z", gloss, 2) + moving(skin("M9 11C12 -16 30 -40 60 -48C71 -20 66 20 44 38C28 39 13 28 9 11Z", gloss, 2) + glimmer(47, -14, 8, 20, 28), sway(28, 24, 6, 2.7, lag)) + glimmer(-31, -16, 11, 32, 14) + trim("M-42 -24C-57 10 -46 48 -12 64", B);
    const reach2 = (x, y, q, k, lag) => moving(l(arm, I, 34) + l(arm, tail, 31) + l("M112 302Q104 314 112 330M44 272Q58 276 70 268", I, 2, 0.6) + tr(x, y, claw(lag), q, k), sway(150, 308, 1.6, 4.8, lag));
    const third = iris === "Trio" && a2;
    plate = fan(legs, 1.8) + bi(rep(3, (i) => tr([151, 125, 106][i], [238, 256, 280][i], p("M-10 7L0 -19L10 7Z", fin, I, 1), [-34, -52, -76][i]))) + reach2(86, 158, -10, 1, 0) + flip(reach2(82, 150, -10, 1.17, 1.1)) + (row.appendage === "Bubbles" ? fringe(312, 236, 1.6) : row.appendage === "Dish" ? fringe(300, 236, 1.4) : bi(fringe(98, 294, 1.24, -22))) + (third ? skin("M249 230L251 164H261L263 230Z", tail, 1) + c(256, 146, 20, gloss, I, 2) : "") + bi(skin(stalk, tail, 1) + c(199, 170, 30, gloss, I, 2) + glimmer(189, 151, 11, 6)) + sigil(256, row.crown === "Orbit" ? 148 : 223, 1.04) + field(shell, 256, 296, 1.36, 0.86) + glimmer(178, 254, 54, 15, -17) + mark(256, 266, 0.98) + pair(256, 170, 57, 20, "stalk") + lip(256, 310, 1.25) + detail(326, 346, 1.1, -18);
    points = [[42, 347], [77, 377], [127, 398], [192, 407], [320, 407], [385, 398], [435, 377], [470, 347]];
  }
  if (sp === "Sea Bunny") {
    const ear = "M-24 12C-41 -36 -42 -98 -14 -142C-6 -153 8 -153 15 -142C41 -98 39 -36 26 12Z", flop = "M-24 12C-41 -32 -43 -80 -19 -106C8 -127 57 -118 83 -74C92 -56 82 -45 65 -52C45 -62 30 -58 26 -42C22 -24 24 -6 26 12Z";
    const tip = "M-34 -90C-31 -116 -23 -130 -14 -142C-6 -153 8 -153 15 -142C26 -126 32 -110 35 -90Q25 -76 14 -90Q3 -74 -10 -90Q-22 -76 -34 -90Z", droop = "M48 -109C64 -100 75 -88 83 -74C92 -56 82 -45 65 -52C57 -56 50 -58 44 -58Q52 -70 42 -80Q55 -92 48 -109Z";
    const tilt = { Still: 15, Lift: 5, Angry: 34, Curious: 12 }[mood], folded = mood === "Curious";
    const horn = (x, q, bent, lag) => tr(x, 178, moving(skin(bent ? flop : ear, gloss) + p("M-9 6C-22 -32 -21 -66 -4 " + (bent ? -88 : -96) + "C13 -66 16 -32 11 6Z", sk.cheek, N, 0, a2 ? 0.6 : 0.3) + p(bent ? droop : tip, M, I, 1.5), sway(0, 6, 2.6, 4.4, lag)), q);
    let fur = "M256 300V138";
    for (let i = 0; i < 12; i++) {
      const at = (n, h) => {
        const t = (-0.5 + 0.62 * n / 12) * pi;
        return round(256 + (152 + h) * Math.cos(t)) + " " + round(292 + (146 + h) * Math.sin(t));
      };
      fur += "Q" + at(i + 0.35, 17) + " " + at(i + 0.95, 19) + "Q" + at(i + 0.8, 6) + " " + at(i + 1, 0);
    }
    const skirt = "M256 330H104Q90 360 66 384Q58 428 104 420Q118 456 154 435Q178 468 206 441Q230 470 256 440Z";
    const coat = "M256 150C334 148 392 198 408 270C420 326 420 362 402 386C368 414 304 420 256 420C208 420 144 414 110 386C92 362 92 326 104 270C120 198 178 148 256 150Z";
    plate = tr(420, 330, moving(rep(6, (i) => tr(0, 0, p("M0 6C-20 -14 -17 -42 0 -58C17 -42 20 -14 0 6Z", fin, I, 1.5) + l("M0 2V-44", I, 1, 0.5), i * 36 - 70)), sway(0, 0, 3, 5.6))) + horn(198, -tilt, false, 0) + horn(314, folded ? 8 : tilt, folded, 0.8) + bi(fringe(108, 262, 1.05)) + bi(p(fur + "L256 300Z", fin, I, 1.5)) + sigil(256, 141, 1.2) + bi(moving(p(skirt, tail, I, 1.5) + l("M206 441Q204 424 210 410M154 435Q156 420 166 404M104 420Q110 408 126 396", I, 1.5, 0.6), swim(-2, 3, 4.6))) + field(coat, 256, 286, 1.3, 1.1) + trim("M116 378Q256 436 396 378", B) + l("M138 256l6 -11M162 214l8 -9M352 206l8 8M378 244l6 11M120 312l3 -12M394 308l3 12M150 348l2 -12M364 350l4 11M206 184l9 -5M306 178l9 5", B, 2, 0.42) + glimmer(180, 214, 62, 24, -36) + mark(256, 208, 1) + pair(256, 278, 55, 27, "bunny") + lip(256, 330, 1.15) + detail(344, 346, 1.25, -16);
    points = [[84, 404], [131, 432], [180, 443], [231, 446], [281, 446], [332, 443], [381, 432], [428, 404]];
  }
  if (sp === "Hammerhead") {
    const hull = "M256 118C330 114 380 132 424 120C458 113 482 138 480 168C478 200 446 212 412 204C374 196 348 208 340 234C352 292 346 362 320 414C302 446 278 464 256 468C234 464 210 446 192 414C166 362 160 292 172 234C164 208 138 196 100 204C66 212 34 200 32 168C30 138 54 113 88 120C132 132 182 114 256 118Z";
    const fins = "M182 292C126 310 66 362 36 446C92 418 152 408 200 398Z";
    defs += lin("belly", [[F, 0], [F, V ? 0.1 : 0.27, 42], [F, V ? 0.02 : 0.06]]);
    const back = skin("M226 128C232 80 262 48 306 34C294 70 298 100 312 128Z", fin) + l("M250 120Q258 82 290 56M274 122Q278 92 294 70", I, 1, 0.5);
    const grin = a2 && row.mouth === "Quiet" ? l("M243 251Q256 258 269 251", J, 3.6, 0.85) : lip(256, 250, 1.8);
    plate = (["Spines", "Lotus", "Diadem"].includes(row.crown) ? tr(122, 58, back, 0, 0.55) : back) + sigil(256, 122, 1.15) + bi(moving(skin(fins, fin) + l("M176 316Q104 352 66 412M184 346Q126 374 98 408M192 374Q150 392 130 406", I, 1, 0.5) + trim("M178 304C122 326 74 374 46 434", B), sway(186, 320, 2.4, 5.2))) + bi(fringe(...{ Bubbles: [146, 306, 1.1, 0], Dish: [92, 124, 1, 0] }[row.appendage] || [60, 190, 0.95, -30])) + field(hull, 256, 236, 1.3, 1.35) + p("M186 262C184 336 194 388 214 418Q234 448 256 453Q278 448 298 418C318 388 328 336 326 262Q256 304 186 262Z", u("belly")) + bi(l("M182 262Q196 272 192 290M180 282Q194 292 190 310M180 302Q194 312 190 330", K, 4, 0.5)) + glimmer(150, 142, 66, 11, -3) + mark(256, 166, 1.05) + pair(256, 168, 174, 28, "hammer") + grin + detail(256, 376, 1.35);
    points = [[54, 420], [98, 404], [142, 398], [184, 394], [328, 394], [370, 398], [414, 404], [458, 420]];
  }
  if (!plate) {
    let bodies = [], eyes = [], patterned = false, on = null;
    const kit = {
      row,
      sp,
      a: a2,
      V,
      active,
      animated,
      K,
      N,
      I,
      F,
      C,
      M,
      D,
      B,
      J,
      A: sk.cheek,
      sk,
      pi,
      round,
      rep,
      id,
      u,
      p,
      l,
      e,
      c,
      g,
      tr,
      flip,
      bi,
      star,
      fade,
      ease,
      loop,
      swim,
      sway,
      moving,
      blink,
      limb,
      rad,
      lin,
      add: (x) => {
        defs += x;
      },
      body,
      fin,
      tail,
      halo,
      glow,
      lens,
      water: water2,
      shade: shade2,
      gloss,
      spark,
      soft,
      light,
      dots,
      glimmer,
      linePoints,
      fish: fish2,
      lip,
      mark,
      detail,
      sigil,
      fringe,
      skin,
      fan,
      illuminated,
      swing,
      iris,
      mood,
      emotion,
      trim: (...q) => {
        patterned = true;
        return trim(...q);
      },
      ribbon: (...q) => {
        patterned = true;
        return ribbon(...q);
      },
      pair: (x, y, sep, r2, ...q) => {
        eyes.push([x - sep, y, r2], [x + sep, y, r2]);
        return pair(x, y, sep, r2, ...q);
      },
      eye: (x, y, r2, ...q) => {
        eyes.push([x, y, r2]);
        return eye(x, y, r2, ...q);
      },
      // canvas is for a body that is not a field: what goes behind it, wherever in the drawing that is.
      canvas: (d) => {
        bodies.push(d);
        return on && bodies.length - 1 === on.at ? on.extra : "";
      },
      field: (d, ...q) => {
        const behind = kit.canvas(d);
        return behind + field(d, ...q) + (on && bodies.length - 1 === on.at ? on.pattern : "");
      },
      warm: (on2) => {
        common = on2;
      },
      ...shapes_exports
    };
    const draw2 = families.map((family2) => family2(kit)[sp]).find(Boolean);
    if (draw2) {
      const before = defs, run = () => {
        common = true;
        ({ plate, points } = draw2());
      };
      run();
      const bare = !patterned && row.arms !== "Plain";
      if (row.appendage !== "None" || bare) {
        const where = bodyOf(bodies, eyes);
        [on, defs, bodies] = [{ at: where.at, extra: row.appendage === "None" ? "" : extra(kit, row.appendage, where), pattern: bare ? trim(flank(where), B) : "" }, before, []];
        swing.length = 0;
        run();
      }
    }
  }
  if (!plate || points.length !== 8) throw Error("Unknown species " + sp);
  const drift = sp === "Phantom Ray" ? -7 : sp === "Whale" ? -3 : -5;
  const figure = g(swim(0, drift, a2 ? 5.4 : 7.2) + plate + lights(points));
  if (cutout2) defs += '<filter id="' + id("fray") + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="11"/></filter><mask id="' + id("soft-edge") + '" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect x="17" y="-30" width="478" height="525" rx="46" fill="#fff" filter="' + u("fray") + '"/></mask>';
  const scene = cutout2 ? g(a2 ? figure : filter(figure, "dark"), "", 1, ' mask="' + u("soft-edge") + '"') : habitat() + (a2 ? figure : filter(figure, "dark")) + shimmer();
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" stroke-linecap="round" stroke-linejoin="round"><defs>' + defs + "</defs>" + scene + "</svg>";
}

// art/faces.js
var BROWS = ["Still", "Curious", "Lift", "Still", "Lift"];
var MOUTHS = ["Smirk", "Smirk", "Hush", "Level", "Smirk", "Quiet", "Fangs"];
var EYES = ["Almond", "Almond", "Almond", "Void", "Almond", "Almond", "Eclipse", "Almond", "Rings"];
var faceOf = (i) => ({
  species: DEX[i][0],
  skin: DEX[i][2],
  backdrop: "Marine Snow",
  glints: [0, 1, 0, 2][i % 4],
  eyes: EYES[i * 7 % 9],
  brow: BROWS[i * 3 % 5],
  mouth: MOUTHS[i * 5 % 7],
  markings: ["Freckles", "None", "None", "Chromatophores", "None"][i % 5],
  appendage: "None",
  arms: ["Plain", "Suckers", "Plain", "Spots"][i % 4],
  torso: "None",
  crown: "None",
  fx: "None"
});

// js/art/pictures.js
var kept = /* @__PURE__ */ new Map();
function address(row, cutout2) {
  const key = cutout2 + Object.values(row).join();
  if (!kept.has(key)) kept.set(key, URL.createObjectURL(new Blob([render(row, { cutout: cutout2, prefix: "s" })], { type: "image/svg+xml" })));
  return kept.get(key);
}
var cutout = (row) => address(row, true);
var portrait = (row) => address(row, false);
var face = (kind) => cutout(faceOf(kind));
async function pngOf(row, size = 1500) {
  const image = new Image(), canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  image.src = portrait(row);
  await image.decode();
  canvas.getContext("2d").drawImage(image, 0, 0, size, size);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
var told = /* @__PURE__ */ new WeakMap();
var near = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) told.get(target)(isIntersecting);
}, { rootMargin: "700px 0px" });
function lazy(source, className = "") {
  const image = new Image();
  image.className = className;
  image.alt = "";
  image.decoding = "async";
  image.draggable = false;
  let wanted = source, close = false;
  const paint = () => {
    if (close && wanted) {
      image.src = wanted();
      wanted = null;
    }
  };
  told.set(image, (isClose) => {
    close = isClose;
    paint();
  });
  near.observe(image);
  return { image, show(next) {
    wanted = next;
    paint();
  } };
}

// js/model/board.js
var inOrder = (a2, b) => b.species - a2.species || a2.creatures - b.creatures || b.rarest - a2.rarest;
function ownersOf(holders) {
  const all = /* @__PURE__ */ new Map();
  for (let number = 1; number < holders.length; number++) {
    const who = holders[number];
    if (!who) continue;
    if (!all.has(who)) all.set(who, { who, seen: /* @__PURE__ */ new Set(), creatures: 0 });
    const one = all.get(who);
    one.seen.add(speciesOf(number));
    one.creatures++;
    one.rarest = number;
  }
  return [...all.values()].map(({ seen, ...one }) => ({ ...one, species: seen.size }));
}
function board(owners, { count, me, needs = [] }) {
  const ranked = [...owners].sort(inOrder).map((one, i) => ({ ...one, place: i + 1, you: one.who === me }));
  return { top: ranked.slice(0, count), mine: ranked.find(({ you }) => you) || null, many: ranked.length, there: needs.map((need) => ranked.filter(({ species }) => species >= need).length) };
}

// js/ui/ladder.js
var along = (species) => 100 * Math.sqrt(species / KINDS);
var ladder = (species) => el(
  "div",
  { class: "ladder", role: "img", "aria-label": species + " of " + KINDS + " species" },
  el("i", { style: `width:${along(species)}%` }),
  NEEDS.map((need) => el("span", { class: species >= need ? "there" : "", style: `left:${along(need)}%` }, el("b", {}, num(need))))
);

// js/views/yours.js
var sayYours = ({ amount, text: text2, act: first }) => el("div", { class: "yours" }, el("p", {}, amount && el("b", {}, amount), el("span", {}, text2)), first && act(first));
var createYours = (box2, yours2) => ({
  draw(state) {
    const say = yours2(state);
    refresh(box2, say && sayYours(say));
  }
});

// js/views/board.js
var AT_ONCE = 25;
var MORE = 50;
var AGAIN = 6e4;
var SOON = 1500;
function createBoard(page, { world: world2, table: table3, none, connect: connect2 }) {
  const mine = el("div"), steps = el("ol", { class: "levels" }), all = $("#board-all", page), list = el("ol", { class: "board" }), more = el("div", { class: "acts" });
  $("#board-mine", page).append(mine, steps);
  const head = el("div", { class: "board-head", "aria-hidden": "true" }, ["", "Owner", "Species", ladder(0), "Creatures", "Pots pay a day"].map((name) => typeof name === "string" ? el("span", {}, name) : name));
  let state = null, owners = null, count = AT_ONCE;
  let near2 = false, busy = false, asked = -Infinity, holds = "";
  new IntersectionObserver(([{ isIntersecting }]) => {
    near2 = isIntersecting;
    draw2();
  }).observe(page);
  async function look2() {
    if (!near2 || busy || !state || document.hidden || performance.now() - asked < (holds === state.numbers.join() ? AGAIN : SOON)) return;
    busy = true;
    asked = performance.now();
    holds = state.numbers.join();
    try {
      owners = await world2.owners();
      show2();
    } catch {
    }
    busy = false;
  }
  function row({ who, place: place2, you, species, creatures, rarest: rarest2 }, apart2) {
    const kind = SPECIES[speciesOf(rarest2)], number = (n, ...words2) => el("span", { class: "board-count" }, el("b", {}, n), " ", words2.map((word2) => el("small", {}, word2)));
    return el(
      "li",
      { class: [you && "you", apart2 && "apart", place2 <= 3 && "ahead"].filter(Boolean).join(" ") },
      el("span", { class: "board-place" }, el("b", {}, num(place2))),
      el("a", { class: "board-who", href: "#" + (you ? "collection" : who), title: "Their rarest is " + a(kind.name) + ", one of " + num(kind.count) }, el("img", { src: portrait(table3.row(rarest2)), alt: "" }), you ? "You" : short(who)),
      number(num(species), "species"),
      ladder(species),
      number(num(creatures), creatures === 1 ? "creature" : "creatures"),
      number(coins(income(state.pots, { creatures, species })), "HKT", " a day")
    );
  }
  function rank({ top, mine: mine2, many }) {
    if (!list.isConnected) fill(all, head, list, more);
    refresh(list, mine2?.place > top.length && row(mine2, true), top.map((one) => row(one)));
    refresh(more, many > top.length && act({ label: "Show more", does: () => {
      count += MORE;
      show2();
    } }));
  }
  function climb(there) {
    const { who } = state, some2 = who.creatures > 0;
    refresh(steps, levels(state.pots, some2 ? who : { creatures: 1, species: 0 }).map(({ need, short: short2, reached: reached2, pays }, i) => {
      const others = there && plural(there[i], "owner"), brings = coins(pays) + " HKT a day", small = (words2) => el("small", { class: "soft" }, words2);
      return el("li", { class: reached2 ? "there" : "" }, el("p", {}, el("b", {}, num(need)), " species"), some2 ? [el("p", { class: "level-far" }, reached2 ? "Reached" : num(short2) + " more"), el("div", { class: "track" }, el("i", { style: `width:${100 * Math.min(who.species / need, 1)}%` })), small((reached2 ? "Pays you " : "Would pay you ") + brings), small(others)] : [small(others), small(brings + " for each creature")]);
    }));
  }
  function place(ranked) {
    const { account, numbers, log } = state;
    if (!account) return { text: "Connect your wallet to see your place, and how far it is to the next level.", act: { label: "Connect a wallet", does: connect2, main: true } };
    if (!numbers.length) {
      const { text: text2, act: act2 } = none(state);
      return { text: act2 ? "You are not on it yet. One creature is enough." : text2, act: act2 };
    }
    const has = "with " + log.size + " species and " + plural(numbers.length, "creature");
    return ranked?.mine ? { amount: "Number " + num(ranked.mine.place), text: "of " + num(ranked.many) + " owners, " + has } : { text: "You are in, " + has + "." };
  }
  function show2() {
    const ranked = owners && board(owners, { count, me: state.account, needs: NEEDS });
    refresh(mine, sayYours(place(ranked)));
    climb(ranked?.there);
    page.classList.toggle("mine", state.numbers.length > 0);
    if (ranked) rank(ranked);
  }
  function draw2(next = state) {
    state = next;
    if (near2 && state) show2();
    look2();
  }
  return { draw: draw2 };
}

// js/views/facts.js
function createFacts({ list, links, proof }, { world: { coin, siphons }, toast: toast2 }) {
  const fact = (name, value, more) => el("div", {}, el("dt", {}, name), el("dd", {}, value, el("small", { class: "soft" }, more)));
  const link2 = (href, text2) => el("a", { href, target: "_blank", rel: "noopener" }, text2);
  async function copy(address3) {
    try {
      await navigator.clipboard.writeText(address3);
      toast2("Copied: " + address3);
    } catch {
      toast2(address3);
    }
  }
  const address2 = (name, where) => el("span", {}, name + " ", el("button", { class: "plain", title: "Copy " + where, onclick: () => copy(where) }, short(where)));
  return {
    draw({ coin: now, water: water2, feeIsMandatory }) {
      const out = SIZE - water2.size;
      refresh(
        list,
        fact("For holders so far", coins(now.collected) + " HKT", dollars(now.collected * now.dollars) + ", not counting the pots."),
        fact("One coin costs", coins(now.price) + " HKT", dollars(now.price * now.dollars) + " before the fee."),
        fact("In the pool", coins(now.inPool) + " HKT", dollars(now.inPool * now.dollars) + ", next to " + coins(now.forSale) + " coins."),
        fact("Burned", coins(now.burned) + " coins", num(out) + " creatures are out. It can never be more than " + num(Math.floor(now.supply)) + " at once."),
        el("div", { class: "facts-ways" }, address2("Coin", coin.token), address2("Creatures", siphons.address), link2(coinUrl(coin.token), "Chart on Hookit"), link2(collectionUrl(siphons.address), "OpenSea"))
      );
      refresh(links, link2(coinUrl(coin.token), "The coin on Hookit"), link2(collectionUrl(siphons.address), "The creatures on OpenSea"));
      refresh(
        proof,
        "The wallet that launched it can edit the page on OpenSea and decide whether marketplaces have to pay the 5%, which they " + (feeIsMandatory ? "have to right now" : "do not have to right now") + ". It can do nothing else. Checked on Ink just now. ",
        link2(coinUrl(coin.token), "The coin on Hookit"),
        ", ",
        link2(collectionUrl(siphons.address), "the creatures on OpenSea"),
        ", ",
        link2(addressUrl(coin.token), "the coin’s contract"),
        ", ",
        link2(addressUrl(siphons.address), "the creatures’ contract"),
        ", ",
        link2(addressUrl(coin.maker), "the launch wallet"),
        "."
      );
    }
  };
}

// js/views/latest.js
var SHOWN = 14;
function createLatest(section, list, { table: table3, onPick }) {
  let cards = /* @__PURE__ */ new Map();
  function card2(number, i) {
    const row = table3.row(number), name = row.skin + " " + row.species + ", one of " + num(SPECIES[speciesOf(number)].count);
    const node = el("li", {}, el("button", { title: name, "aria-label": name, onclick: () => onPick(number) }, el("img", { src: portrait(row), alt: "" })));
    if (cards.size && !calm.matches) node.animate([{ opacity: 0, translate: "0 24px" }, { opacity: 1, translate: "0 0" }], { duration: 420, delay: i * 40, easing: "cubic-bezier(.2, .8, .3, 1)", fill: "backwards" });
    return node;
  }
  return {
    draw({ latest }) {
      const now = latest.slice(0, SHOWN);
      section.hidden = !now.length;
      if (now.join() === [...cards.keys()].join()) return;
      cards = new Map(now.map((number, i) => [number, cards.get(number) || card2(number, i)]));
      fill(list, [...cards.values()]);
    }
  };
}

// js/views/log.js
var BELOW = 14;
function createLog(bar, { top }) {
  let atTop = true, same2 = true, open = false, last = null;
  function settle() {
    const waits = same2 && atTop;
    bar.classList.toggle("waits", waits);
    document.documentElement.style.setProperty("--foot", (waits || !bar.offsetHeight ? 0 : bar.offsetHeight + (parseFloat(getComputedStyle(bar).bottom) || BELOW)) + "px");
  }
  new IntersectionObserver(([{ isIntersecting }]) => {
    atTop = isIntersecting;
    settle();
  }).observe(top);
  new ResizeObserver(settle).observe(bar);
  function unfold(next) {
    if (next === open || !last) return;
    open = next;
    draw2(...last);
  }
  addEventListener("click", ({ target }) => {
    if (!target.closest?.(".log-turn")) unfold(false);
  });
  function draw2(state, said) {
    const { log, logged, account, busy } = state, { title, text: text2, aside, acts, echoes = false, counts = false } = said;
    last = [state, said];
    same2 = echoes;
    settle();
    for (const [name, on] of Object.entries({ empty: !logged, counts, guest: !account, open })) bar.classList.toggle(name, on);
    document.documentElement.classList.toggle("known", !!account);
    refresh(
      bar,
      account && el("button", { class: "log-turn", "aria-expanded": String(open), "aria-label": open ? "Show less" : "Show more", onclick: () => unfold(!open) }),
      el("div", { class: "log-say" }, el("p", { class: "log-count" }, title), el("div", { class: "soft small" }, el("span", {}, text2), aside && [" ", el("span", { class: "log-more" }, aside.map(({ label, does }) => el("button", { class: "plain", onclick: does }, label)))])),
      ladder(log.size),
      el("div", { class: "acts" }, acts.filter(Boolean).map((one) => act({ ...one, off: busy || one.off })))
    );
  }
  return { draw: draw2 };
}

// js/model/depth.js
var BOTTOM = WATERS.length;
var waterAt = (step2) => Math.min(Math.max(Math.floor(step2), 0), BOTTOM - 1);
function stepOf(meters) {
  const zone = Math.max(WATERS.findLastIndex(({ from: from2 }) => meters >= from2), 0), { from, to } = WATERS[zone];
  return zone + (meters - from) / (to - from);
}
function metersAt(step2) {
  const zone = waterAt(step2), { from, to } = WATERS[zone];
  return from + (to - from) * Math.min(Math.max(step2 - zone, 0), 1);
}

// js/lib/random.js
function stream(seed) {
  let a2 = seed >>> 0;
  return () => {
    a2 = a2 + 1831565813 | 0;
    let t = Math.imul(a2 ^ a2 >>> 15, 1 | a2);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// js/art/cells.js
function layCells(width, height, spacing = 30) {
  const cells = [];
  for (let line = 0, y = -spacing; y < height + spacing; line++, y += spacing * 0.866)
    for (let x = line % 2 * spacing / 2 - spacing; x < width + spacing; x += spacing) {
      const noise = (seed) => {
        const v = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
        return v - Math.floor(v);
      };
      cells.push({ x: x + (noise(1) - 0.5) * spacing * 0.3, y: y + (noise(2) - 0.5) * spacing * 0.3, grain: noise(3), size: 0, from: 0, to: 0, delay: 0 });
    }
  return cells;
}
function restSize(cell, { width, height, center, reach: reach2 = 1, lit = true, spacing = 30 }) {
  const far = Math.hypot(cell.x - center[0] * width, cell.y - center[1] * height) / (Math.max(width, height) * 0.82 * reach2);
  const open = Math.max(0, 1 - far) ** 1.35;
  return (0.073 + open * 0.667) * spacing * (0.72 + cell.grain * 0.5) * (lit ? 1 : 0.72);
}
function drawCells(pen, cells, colorOf) {
  const batches = /* @__PURE__ */ new Map();
  for (const cell of cells) {
    const key = colorOf(cell);
    if (!batches.has(key)) batches.set(key, new Path2D());
    const path = batches.get(key), size = Math.max(cell.size, 0);
    path.moveTo(cell.x + size, cell.y);
    path.arc(cell.x, cell.y, size, 0, 2 * Math.PI);
  }
  for (const [color, path] of batches) {
    pen.fillStyle = color;
    pen.fill(path);
  }
}

// js/art/logo.js
var MARK = { arms: "M22.96 41.66C23.03 42.22 23.38 43.96 23.38 45.02C23.37 46.07 23.18 47 22.94 48.01C22.69 49.03 22.29 50.02 21.91 51.1C21.53 52.19 21.01 53.3 20.65 54.53C20.28 55.76 19.86 57.07 19.71 58.5C19.57 59.94 19.51 61.48 19.78 63.11C20.06 64.75 21.1 67.46 21.36 68.33A2.2 2.2 0 0 0 25.44 66.67C25.28 65.98 24.6 63.77 24.48 62.55C24.37 61.33 24.52 60.36 24.72 59.34C24.93 58.33 25.31 57.44 25.72 56.46C26.14 55.48 26.69 54.53 27.21 53.44C27.72 52.35 28.35 51.23 28.79 49.92C29.24 48.61 29.73 47.18 29.9 45.59C30.07 43.99 29.85 41.22 29.84 40.34ZM34.16 40.34C34.15 41.22 33.93 43.99 34.1 45.59C34.27 47.18 34.76 48.61 35.21 49.92C35.65 51.23 36.28 52.35 36.79 53.44C37.31 54.53 37.86 55.48 38.28 56.46C38.69 57.44 39.07 58.33 39.28 59.34C39.48 60.36 39.63 61.33 39.52 62.55C39.4 63.77 38.72 65.98 38.56 66.67A2.2 2.2 0 0 0 42.64 68.33C42.9 67.46 43.94 64.75 44.22 63.11C44.49 61.48 44.43 59.94 44.29 58.5C44.14 57.07 43.72 55.76 43.35 54.53C42.99 53.3 42.47 52.19 42.09 51.1C41.71 50.02 41.31 49.03 41.06 48.01C40.82 47 40.63 46.07 40.62 45.02C40.62 43.96 40.97 42.22 41.04 41.66ZM13.05 39.52C13.14 39.97 13.57 41.35 13.57 42.19C13.57 43.03 13.36 43.71 13.03 44.54C12.69 45.37 12.14 46.23 11.56 47.16C10.98 48.09 10.2 49.04 9.57 50.13C8.94 51.22 8.17 52.36 7.77 53.68C7.36 55 7.01 56.52 7.15 58.06C7.29 59.61 8.37 62.14 8.62 62.95A2.2 2.2 0 0 0 12.58 61.05C12.47 60.52 11.9 58.8 11.88 57.89C11.86 56.98 12.12 56.35 12.48 55.58C12.83 54.8 13.39 54.08 14.01 53.25C14.63 52.42 15.46 51.59 16.21 50.6C16.96 49.62 17.88 48.6 18.52 47.32C19.17 46.04 19.87 44.57 20.08 42.93C20.28 41.29 19.8 38.39 19.75 37.48ZM44.25 37.48C44.2 38.39 43.72 41.29 43.92 42.93C44.13 44.57 44.83 46.04 45.48 47.32C46.12 48.6 47.04 49.62 47.79 50.6C48.54 51.59 49.37 52.42 49.99 53.25C50.61 54.08 51.17 54.8 51.52 55.58C51.88 56.35 52.14 56.98 52.12 57.89C52.1 58.8 51.53 60.52 51.42 61.05A2.2 2.2 0 0 0 55.38 62.95C55.63 62.14 56.71 59.61 56.85 58.06C56.99 56.52 56.64 55 56.23 53.68C55.83 52.36 55.06 51.22 54.43 50.13C53.8 49.04 53.02 48.09 52.44 47.16C51.86 46.23 51.31 45.37 50.97 44.54C50.64 43.71 50.43 43.03 50.43 42.19C50.43 41.35 50.86 39.97 50.95 39.52Z", bell: "M4 33.5C4 15 15.5 4 32 4S60 15 60 33.5C60 38.4 56.4 40.2 52.6 38.8C46 41.9 39.2 43.4 32 43.4S18 41.9 11.4 38.8C7.6 40.2 4 38.4 4 33.5ZM32 9.5C32.72 18.55 35.63 22.1 43 23C35.63 23.9 32.72 27.45 32 36.5C31.29 27.45 28.37 23.9 21 23C28.37 22.1 31.29 18.55 32 9.5Z" };
var NAME = { letters: "M340 3Q284 3 227.5 -8.5Q171 -20 123.5 -42.5Q76 -65 47 -97.5Q18 -130 18 -173Q18 -228 53 -261Q88 -294 135 -292Q172 -291 209 -276.5Q246 -262 284.5 -248Q323 -234 362 -234Q401 -234 416 -244Q431 -254 431 -271Q431 -291 410 -304Q389 -317 357 -324L308 -336Q232 -354 172 -376.5Q112 -399 77.5 -436.5Q43 -474 43 -537Q43 -606 81 -649.5Q119 -693 184 -713Q249 -733 329 -733Q411 -733 473 -716Q535 -699 569.5 -667Q604 -635 604 -589Q604 -540 577.5 -512.5Q551 -485 507 -485Q478 -485 446.5 -495Q415 -505 380.5 -514.5Q346 -524 307 -524Q272 -524 254 -513.5Q236 -503 236 -486Q236 -465 260 -455Q284 -445 339 -431L395 -418Q464 -401 516 -377Q568 -353 597 -314Q626 -275 626 -212Q626 -136 590 -88.5Q554 -41 490 -19Q426 3 340 3ZM751 0Q704 0 681 -26Q658 -52 658 -91V-433Q658 -476 681 -501Q704 -526 751 -526Q798 -526 821.5 -501Q845 -476 845 -435V-91Q845 -52 820.5 -26Q796 0 751 0ZM1254 0Q1199 0 1162.5 -34Q1126 -68 1116 -122H1098V108Q1098 149 1075 177.5Q1052 206 1005 206Q960 206 935.5 177.5Q911 149 911 106V-268Q911 -318 907.5 -352.5Q904 -387 901 -415Q897 -457 918 -486.5Q939 -516 986 -522Q1047 -530 1072.5 -500.5Q1098 -471 1098 -409V-361L1102 -360Q1107 -399 1125.5 -436.5Q1144 -474 1178 -498.5Q1212 -523 1264 -523Q1351 -523 1393.5 -453.5Q1436 -384 1436 -268Q1436 0 1254 0ZM1094 -270Q1094 -254 1098 -245Q1104 -226 1123.5 -217.5Q1143 -209 1182 -209Q1232 -209 1250.5 -224Q1269 -239 1269 -270Q1269 -302 1251 -316.5Q1233 -331 1183 -331Q1143 -331 1123.5 -322.5Q1104 -314 1098 -295Q1094 -286 1094 -270ZM1581 0Q1537 0 1511.5 -26.5Q1486 -53 1486 -92V-671Q1486 -713 1511.5 -742Q1537 -771 1584 -771Q1630 -771 1653.5 -742Q1677 -713 1677 -670V-371H1695Q1695 -428 1715.5 -461Q1736 -494 1768.5 -508.5Q1801 -523 1835 -523Q1895 -523 1926.5 -493.5Q1958 -464 1969.5 -415Q1981 -366 1981 -308V-92Q1981 -51 1954.5 -25.5Q1928 0 1884 0Q1839 0 1813 -25.5Q1787 -51 1787 -92V-269Q1787 -305 1773 -325Q1759 -345 1732 -345Q1705 -345 1691 -323Q1677 -301 1677 -267V-92Q1677 -53 1651.5 -26.5Q1626 0 1581 0ZM2275 2Q2158 2 2088.5 -67.5Q2019 -137 2019 -264Q2019 -342 2051 -401Q2083 -460 2140.5 -493.5Q2198 -527 2275 -527Q2361 -527 2418 -493.5Q2475 -460 2503.5 -401Q2532 -342 2532 -264Q2532 -137 2468.5 -67.5Q2405 2 2275 2ZM2138 -281Q2138 -250 2169 -237.5Q2200 -225 2275 -225Q2350 -225 2381 -237.5Q2412 -250 2412 -281Q2412 -311 2381 -323Q2350 -335 2275 -335Q2200 -335 2169 -323Q2138 -311 2138 -281ZM2678 0Q2634 0 2607.5 -26.5Q2581 -53 2581 -92V-423Q2581 -465 2606 -494Q2631 -523 2678 -523Q2724 -523 2748 -494Q2772 -465 2772 -421V-371H2790Q2790 -428 2810.5 -461Q2831 -494 2863 -508.5Q2895 -523 2927 -523Q3004 -523 3040 -467.5Q3076 -412 3076 -310V-92Q3076 -53 3050 -26.5Q3024 0 2980 0Q2935 0 2908.5 -26.5Q2882 -53 2882 -92V-269Q2882 -305 2868.5 -325Q2855 -345 2829 -345Q2799 -345 2785.5 -323Q2772 -301 2772 -267V-92Q2772 -53 2747 -26.5Q2722 0 2678 0ZM3380 13Q3311 13 3252.5 -0.5Q3194 -14 3159 -43.5Q3124 -73 3124 -122Q3124 -165 3150 -193Q3176 -221 3219 -221Q3246 -221 3273.5 -212.5Q3301 -204 3332 -196Q3363 -188 3399 -188Q3431 -188 3442 -191.5Q3453 -195 3453 -205Q3453 -217 3439.5 -221Q3426 -225 3394 -231L3322 -245Q3277 -254 3234.5 -268.5Q3192 -283 3164.5 -312Q3137 -341 3137 -391Q3137 -459 3197.5 -497Q3258 -535 3373 -535Q3439 -535 3491.5 -522Q3544 -509 3575 -483.5Q3606 -458 3606 -420Q3607 -379 3584 -354Q3561 -329 3526 -329Q3501 -329 3475.5 -335.5Q3450 -342 3420.5 -349.5Q3391 -357 3353 -358Q3326 -360 3309 -355Q3292 -350 3292 -339Q3292 -327 3312 -322.5Q3332 -318 3372 -311L3443 -298Q3508 -287 3546.5 -270.5Q3585 -254 3602 -225Q3619 -196 3619 -145Q3619 -92 3588.5 -56.5Q3558 -21 3504 -4Q3450 13 3380 13Z", dot: "M758.5 -881C766.82 -768.44 800.74 -724.26 886.5 -713C800.74 -701.74 766.82 -657.56 758.5 -545C750.18 -657.56 716.26 -701.74 630.5 -713C716.26 -724.26 750.18 -768.44 758.5 -881Z", width: 3641 };

// js/lib/color.js
var rgb = (hex2) => [1, 3, 5].map((i) => parseInt(hex2.slice(i, i + 2), 16) / 255);
function mix(a2, b, t) {
  const [x, y] = [rgb(a2), rgb(b)];
  return "#" + x.map((v, i) => Math.round(255 * (v + (y[i] - v) * t)).toString(16).padStart(2, "0")).join("");
}

// js/art/shades.js
var TRENCH = { ground: "#04050d", cell: "#0c0f20", raised: "#10142a", line: "#363b62", ink: "#f1f6f7", soft: "#b5bdd3", lamp: "#a0ffd2", "lamp-ink": "#04281b", glow: "#2b8f6e" };
var SURFACE = { ground: "#061517", cell: "#0e2a2c", raised: "#10292f", line: "#2f6963", ink: "#f3fdf9", soft: "#bfdcd6", lamp: "#b0ffda", "lamp-ink": "#04281b", glow: "#3fc79a" };
var FLOOR = 5;
var FADES = 1.7;
var tone = (depth, name) => mix(SURFACE[name], TRENCH[name], 1 - (1 - Math.min(Math.max(depth / FLOOR, 0), 1)) ** FADES);

// js/art/scene.js
function paintWater(pen, { width, height, from = 0, to = FLOOR, across: across2 = false }) {
  const depth = (part2) => from + (to - from) * part2, water2 = pen.createLinearGradient(0, 0, across2 ? width : 0, across2 ? 0 : height);
  for (let i = 0; i <= 20; i++) water2.addColorStop(i / 20, tone(depth(i / 20), "ground"));
  pen.fillStyle = water2;
  pen.fillRect(0, 0, width, height);
  const spacing = height * 0.036, cells = layCells(width, height, spacing);
  for (const cell of cells) cell.size = spacing * (0.1 + cell.grain * 0.42);
  drawCells(pen, cells, (cell) => tone(depth(Math.round(40 * (across2 ? cell.x / width : cell.y / height)) / 40), "cell"));
}
async function pictured(row) {
  const image = new Image(), url = URL.createObjectURL(new Blob([render(row, { cutout: true, prefix: "s" })], { type: "image/svg+xml" }));
  image.src = url;
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return image;
}
function drawLogo(pen, { x, y, high, lamp: lamp2, ink: ink2, dot = lamp2 }) {
  const size = high / 72, type = size / 15, left = 69 * size;
  pen.save();
  pen.translate(x, y);
  pen.scale(size, size);
  pen.fillStyle = lamp2;
  pen.fill(new Path2D(MARK.arms));
  pen.fill(new Path2D(MARK.bell), "evenodd");
  pen.restore();
  if (!ink2) return 64 * size;
  pen.save();
  pen.translate(x + left, y + 60 * size);
  pen.scale(type, type);
  pen.fillStyle = ink2;
  pen.fill(new Path2D(NAME.letters));
  pen.fillStyle = dot;
  pen.fill(new Path2D(NAME.dot));
  pen.restore();
  return left + NAME.width * type;
}
var blobOf = (canvas, type = "image/png", quality) => new Promise((done) => canvas.toBlob(done, type, quality));

// js/art/deep.js
var STRETCH = 3e3;
var SPECKS = 54;
var VIEW = 0.3;
var PASSING = [
  ["Octo", 0.2, 0.08, 0.5, 0.5],
  ["Dolphin", 0.64, 0.9, 0.46, 0.62],
  ["Great White", 1.24, 0.06, 0.62, 0.55],
  ["Vampire Squid", 1.7, 0.93, 0.42, 0.7],
  ["Sperm Whale", 2.2, 0.9, 0.7, 0.45],
  ["Phantom Jelly", 2.68, 0.06, 0.56, 0.6],
  ["Colossal Squid", 3.22, 0.92, 0.6, 0.55],
  ["Megalodon", 3.7, 0.07, 0.66, 0.5],
  ["Ghost Whale", 4.2, 0.92, 0.66, 0.5],
  ["Leviathan", 4.66, 0.04, 0.7, 0.5]
];
var RAYS = [[-0.12, 0.16], [0.2, 0.1], [0.46, 0.2], [0.82, 0.12]];
var shade = (step2, name) => tone(step2 < 0.5 ? step2 * 2 : step2 + 0.5, name);
var grain = (line, i) => {
  const v = Math.sin(line * 78.233 + i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
var shapes = () => Promise.all(PASSING.map(async ([name, step2, x, size, far]) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: 320, height: 320 }), pen = canvas.getContext("2d"), deep = step2 > 3;
  pen.drawImage(await pictured(faceOf(SPECIES.findIndex((species) => species.name === name))), 0, 0, 320, 320);
  pen.globalCompositeOperation = "source-in";
  pen.fillStyle = deep ? shade(step2, "line") : shade(step2 + 1.2, "ground");
  pen.fillRect(0, 0, 320, 320);
  return { canvas, step: step2, x, size, far, strong: deep ? 0.24 : 0.5 };
}));
function createDeep() {
  const chance2 = stream(151), specks = Array.from({ length: SPECKS }, (_, i) => ({ x: chance2(), y: chance2(), size: 2 + chance2() ** 2 * 11, near: 0.6 + chance2() * 0.9, bubble: (i + 0.5) / SPECKS }));
  function drawRays(pen, { width, height, at, now }) {
    const strength = Math.max(0, 1 - at / 0.9);
    if (!strength) return;
    for (const [i, [x, broad]] of RAYS.entries()) {
      const sway = Math.sin(now / 2600 + i * 1.9), light = pen.createLinearGradient(0, 0, 0, height * 0.95);
      light.addColorStop(0, `rgba(182, 255, 221, ${0.17 * strength * (0.75 + 0.25 * sway)})`);
      light.addColorStop(1, "rgba(182, 255, 221, 0)");
      pen.fillStyle = light;
      pen.beginPath();
      pen.moveTo(x * width, 0);
      pen.lineTo((x + broad) * width, 0);
      pen.lineTo((x + broad * 2.1 + 0.1 + sway * 0.03) * width, height);
      pen.lineTo((x + 0.06 + sway * 0.03) * width, height);
      pen.fill();
    }
  }
  function drawLamp(pen, { width, height, at, now }) {
    const strength = Math.min(Math.max((at - 0.7) / 1.4, 0), 1) * (0.9 + 0.1 * Math.sin(now / 700));
    if (!strength) return;
    const [x, y, reach2] = [width / 2, height * 0.56, Math.min(width, height) * 0.52], light = pen.createRadialGradient(x, y, 0, x, y, reach2);
    light.addColorStop(0, shade(at, "glow"));
    light.addColorStop(1, shade(at, "glow") + "00");
    pen.globalAlpha = 0.34 * strength;
    pen.fillStyle = light;
    pen.fillRect(x - reach2, y - reach2, 2 * reach2, 2 * reach2);
    pen.globalAlpha = 1;
  }
  function drawDots(pen, { width, height, at, flow: flow2 }) {
    const spacing = Math.max(26, Math.min(width, height) / 17), line = spacing * 0.866, gone = flow2 * 0.55, first = Math.floor(gone / line) - 1;
    for (let i = first; (i - 1) * line - gone < height; i++) {
      const y = i * line - gone;
      pen.fillStyle = shade(at + (y / height - 0.5) * 2 * VIEW, "cell");
      pen.beginPath();
      for (let k = -1, x; (x = k * spacing + (i & 1) * spacing / 2) < width + spacing; k++) {
        const size = spacing * (0.06 + grain(i, k) * 0.36);
        pen.moveTo(x + size, y);
        pen.arc(x, y, size, 0, 2 * Math.PI);
      }
      pen.fill();
    }
  }
  function drawShapes(pen, { width, height, at, passing }) {
    for (const { canvas, step: step2, size, x, far, strong } of passing) {
      const broad = size * Math.max(Math.min(width, height), width * 0.5), y = height * 0.5 + (step2 - at) * STRETCH * far;
      if (y < -broad || y > height + broad) continue;
      pen.globalAlpha = strong;
      pen.drawImage(canvas, x * width - broad / 2, y - broad / 2, broad, broad);
    }
    pen.globalAlpha = 1;
  }
  function drawSpecks(pen, { width, height, at, flow: flow2, speed }) {
    pen.strokeStyle = pen.fillStyle = shade(at, "lamp");
    pen.lineCap = "round";
    for (const { x, y, size, near: near2, bubble } of specks) {
      const span2 = height + 160, top = ((y * span2 - flow2 * near2) % span2 + span2) % span2 - 80, long = Math.min(Math.abs(speed) * near2 * 0.024, height * 0.3);
      pen.globalAlpha = 0.16 + 0.3 * (near2 - 0.6);
      if (long > 14) {
        pen.lineWidth = Math.max(size * 0.24, 1);
        pen.beginPath();
        pen.moveTo(x * width, top);
        pen.lineTo(x * width, top + long);
        pen.stroke();
      } else {
        pen.beginPath();
        pen.arc(x * width, top, bubble > at / 3 ? size : size * 0.28, 0, 2 * Math.PI);
        if (bubble > at / 3) {
          pen.lineWidth = 1.6;
          pen.stroke();
        } else pen.fill();
      }
    }
    pen.globalAlpha = 1;
  }
  return function paint(pen, view) {
    const { width, height, at } = view, water2 = pen.createLinearGradient(0, 0, 0, height);
    for (let i = 0; i <= 4; i++) water2.addColorStop(i / 4, shade(at + (i / 4 - 0.5) * 2 * VIEW, "ground"));
    pen.fillStyle = water2;
    pen.fillRect(0, 0, width, height);
    for (const draw2 of [drawDots, drawRays, drawLamp, drawShapes, drawSpecks]) draw2(pen, view);
  };
}

// js/art/descent.js
var SHARP = 1.5;
var DRIFT = 46;
var HERE = 0.06;
var SLOWLY2 = 1900;
var glide = (t) => t * t * (3 - 2 * t);
function createDescent(canvas, onMove) {
  const pen = canvas.getContext("2d"), paint = createDeep();
  let width = 0, height = 0, at = 0, flow2 = 0, speed = 0, last = 0, running = 0, ride = null, passing = [];
  function fit2() {
    const scale = Math.min(devicePixelRatio || 1, SHARP);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function frame(now) {
    const passed = Math.min(now - (last || now), 60), before = at;
    last = now;
    if (ride) {
      const part2 = Math.min((now - ride.began) / ride.ms, 1);
      at = ride.from + (ride.to - ride.from) * glide(part2);
      if (part2 === 1) {
        const { done } = ride;
        ride = null;
        done();
      }
    } else if (at < HERE) at += (HERE - at) * (1 - Math.exp(-passed / SLOWLY2));
    const moved = (at - before) * STRETCH + DRIFT * passed / 1e3;
    flow2 += moved;
    speed = passed ? speed * 0.6 + moved / passed * 400 : speed;
    paint(pen, { width, height, at, flow: flow2, speed, now, passing });
    onMove(at);
    running = requestAnimationFrame(frame);
  }
  const halt = () => {
    cancelAnimationFrame(running);
    running = last = 0;
  };
  addEventListener("resize", () => {
    if (running) fit2();
  });
  return {
    /** At the surface, slowly sinking. */
    begin() {
      halt();
      ride?.done();
      at = speed = 0;
      ride = null;
      fit2();
      if (!passing.length) shapes().then((all) => {
        passing = all;
      }).catch(() => {
      });
      running = requestAnimationFrame(frame);
    },
    /** Down to some place. Resolves when it is reached, or when something else has come up. */
    to(step2, ms) {
      ride?.done();
      return new Promise((done) => {
        ride = { from: at, to: Math.min(step2, BOTTOM), began: performance.now(), ms, done };
      });
    },
    /** Right there, without a ride. */
    stay(step2) {
      ride?.done();
      ride = null;
      at = Math.min(step2, BOTTOM);
    },
    get at() {
      return at;
    },
    end: halt
  };
}

// js/views/reveal.js
var SLOWLY3 = 5;
var RUSH2 = 2200;
var STEP2 = 110;
var RIDE = 420;
var FURTHER = 760;
var RISE = 480;
var LIGHT = 420;
var STAY = 560;
var LAST = { ride: 1.35, rise: 1.8, stay: 1500 };
var SHOWN2 = 9;
var LATE2 = 15e3;
var RARE = 6;
var wait2 = (ms) => new Promise((done) => setTimeout(done, ms));
var inOrder2 = (numbers) => [...numbers].sort((one, two) => one - two);
var placeOf = (number) => stepOf(SPECIES[speciesOf(number)].depth);
function createReveal(dialog, { world: world2, table: table3, deeds: deeds3, share: share3, get, reroll, toast: toast2 }) {
  const image = el("img", { alt: "" }), name = el("p", { class: "reveal-name" }), line = el("p", { class: "soft" }), tally = el("p", { class: "reveal-tally" });
  const canvas = el("canvas", { class: "reveal-water", "aria-hidden": "true" }), meters = el("b"), water2 = el("span"), sign = el("p", { class: "reveal-sign", "aria-hidden": "true" }), mark = el("i");
  const scale = el("div", { class: "reveal-scale", "aria-hidden": "true" }, WATERS.map(({ name: name2 }) => el("span", {}, name2)), mark);
  const stage = el("div", { class: "reveal-stage" }, tally, el("p", { class: "reveal-meter" }, meters, water2), el("div", { class: "reveal-one" }, image), name, line), end = el("div", { class: "reveal-end" });
  fill(dialog, canvas, sign, scale, stage, end);
  let turn2 = 0, shown = null, zone = -1;
  const descent = createDescent(canvas, (step2) => {
    meters.textContent = num(Math.round(metersAt(step2))) + " m";
    mark.style.top = 20 * step2 + "%";
    enter(waterAt(step2));
  });
  function enter(next) {
    if (next === zone) return;
    const deeper = zone >= 0 && next > zone;
    zone = next;
    water2.textContent = WATERS[zone].name;
    if (deeper && !stage.hidden) {
      sign.textContent = WATERS[zone].name;
      sign.animate([{ translate: "0 46vh", opacity: 0 }, { translate: "0 8vh", opacity: 0.26, offset: 0.4 }, { translate: "0 -46vh", opacity: 0 }], { duration: 900, easing: "linear" });
    }
  }
  dialog.addEventListener("close", () => {
    if (!dialog.open) {
      turn2++;
      descent.end();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (shown && !event.target.closest("button")) finish();
  });
  async function play({ many, up }, before) {
    const mine = ++turn2;
    shown = null;
    zone = -1;
    end.hidden = true;
    stage.hidden = scale.hidden = false;
    fill(tally, "Diving for " + (many === 1 ? "one creature" : num(many) + " creatures"));
    image.removeAttribute("src");
    fill(name);
    fill(line, "Who " + (many === 1 ? "it is" : "they are") + " is being drawn right now. Nobody could know it before.");
    if (!dialog.open) dialog.showModal();
    if (calm.matches) enter(0);
    else descent.begin();
    const late = setTimeout(() => {
      if (mine === turn2) fill(line, "This draw takes longer than usual. You can look around meanwhile, they come up all the same.");
    }, LATE2);
    const numbers = inOrder2(await up);
    clearTimeout(late);
    if (!numbers.length) {
      if (mine === turn2) dialog.close();
      return numbers;
    }
    if (mine !== turn2) {
      toast2("Up came " + (numbers.length === 1 ? a(titled(numbers[0])) : plural(numbers.length, "creature") + ", the rarest of them " + a(titled(numbers.at(-1)))) + ".");
      return numbers;
    }
    shown = { numbers, before };
    perform(numbers, mine);
    return numbers;
  }
  const titled = (number) => {
    const { skin, species } = table3.row(number);
    return skin + " " + species;
  };
  async function perform(all, mine) {
    const over = () => mine !== turn2, kinds = new Set(shown.before.log.standIn.keys()), had = kinds.size;
    const count = (kind) => {
      kinds.add(kind);
      fill(tally, el("b", {}, kinds.size - had), " new to you");
    };
    fill(line);
    if (calm.matches) {
      finish();
      return;
    }
    const slow = all.slice(-SLOWLY3), quick = all.slice(0, -SLOWLY3);
    if (quick.length) {
      const pause = Math.min(RUSH2 / quick.length, STEP2);
      descent.to(placeOf(quick.at(-1)), pause * quick.length);
      for (const number of quick) {
        if (over()) return;
        image.src = cutout(table3.row(number));
        count(speciesOf(number));
        await wait2(pause);
      }
    }
    for (const [i, number] of slow.entries()) {
      const kind = speciesOf(number), last = i === slow.length - 1, place = placeOf(number);
      fill(name);
      fill(line);
      image.removeAttribute("src");
      await descent.to(place, (RIDE + FURTHER * Math.abs(place - descent.at)) * (last ? LAST.ride : 1));
      if (over()) return;
      image.src = cutout(table3.row(number));
      await image.decode().catch(() => {
      });
      if (over()) return;
      const rise = RISE * (last ? LAST.rise : 1);
      image.animate([{ translate: "0 34%", scale: 0.72, filter: "brightness(0) invert(1)", opacity: 0 }, { translate: "0 0", scale: 1, filter: "brightness(0) invert(1)", opacity: 0.22 }], { duration: rise, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "forwards" });
      await wait2(rise);
      if (over()) return;
      image.animate([{ filter: "brightness(3) saturate(0)", opacity: 0.5, scale: 1.1 }, { filter: "none", opacity: 1, scale: 1 }], { duration: LIGHT, easing: "ease-out", fill: "forwards" });
      count(kind);
      fill(name, titled(number));
      fill(line, "One of " + num(SPECIES[kind].count));
      await wait2(last ? LAST.stay : STAY);
    }
    if (!over()) finish();
  }
  function finish() {
    if (!dialog.open || !end.hidden) return;
    turn2++;
    const { numbers, before } = shown, state = world2.look(), { log } = state, again = reroll(state), isNew = (number) => !before.log.has(speciesOf(number));
    const now = reached(log.size), won = NEEDS.slice(reached(before.log.size), now), next = NEEDS[now], rarest2 = [...numbers].reverse(), fresh = rarest2.filter(isNew);
    const pots = won.length ? "You share the " + (won.length > 1 ? "pots" : "pot") + " for " + listed(won) + " now." : next ? "You have " + log.size + " species, and " + (next - log.size) + " more open the " + (now ? "next" : "first") + " deep pot." : "";
    const leave = (does) => () => {
      dialog.close();
      does?.();
    };
    image.getAnimations().forEach((one) => one.cancel());
    stage.hidden = scale.hidden = true;
    end.hidden = false;
    descent.stay(placeOf(numbers.at(-1)));
    enter(waterAt(placeOf(numbers.at(-1))));
    end.classList.toggle("sole", numbers.length === 1);
    fill(end, numbers.length === 1 ? sole(numbers[0], !!fresh.length, pots) : several(rarest2, new Set(fresh.map(speciesOf)).size, isNew, pots), el(
      "div",
      { class: "acts" },
      again && act({ ...again, does: leave(again.does) }),
      act({ ...get, does: get.does && leave(get.does), main: !again }),
      el("button", { class: "btn", onclick: leave(share3) }, "Share"),
      el("button", { class: "btn", onclick: leave(fresh.length ? () => deeds3.show(speciesOf(fresh[0])) : null) }, "Look around")
    ));
  }
  const inAll = (number) => SPECIES[speciesOf(number)].count;
  function sole(number, fresh, pots) {
    const { rank, traits, row } = table3.about(number), rare = [...traits].sort((one, two) => one.share - two.share).slice(0, RARE);
    return [el("img", { src: portrait(row), alt: "" }), el(
      "div",
      { class: "sole-say" },
      el("p", { class: "lamp" }, (fresh ? "New to you, one of " : "You had one already. One of ") + num(inAll(number))),
      el("h2", { id: "reveal-title" }, titled(number)),
      el("p", { class: "lede" }, SPECIES[speciesOf(number)].line),
      el("p", { class: "soft" }, "Rank " + rank + " of " + inAll(number) + " of its kind, by looks. " + pots),
      el("ul", { class: "traits" }, rare.map(({ label, value, share: share4 }) => el("li", {}, el("small", {}, label), el("span", {}, (share4 * 100).toFixed(share4 < 0.1 ? 1 : 0) + "%"), el("b", {}, value))))
    )];
  }
  function several(rarest2, fresh, isNew, pots) {
    const best = SPECIES[speciesOf(rarest2[0])];
    return [
      el("h2", { id: "reveal-title" }, plural(rarest2.length, "creature") + ", " + (fresh ? (fresh === rarest2.length ? "all" : fresh) + " new to you" : "nothing new")),
      el("p", { class: "lede" }, "The rarest is " + a(best.name) + ". There are " + num(best.count) + " in the whole sea. " + pots),
      el("ul", { class: "hand" }, rarest2.slice(0, SHOWN2).map((number) => el("li", {}, el("img", { src: portrait(table3.row(number)), alt: "" }), el("b", {}, titled(number)), el("small", { class: isNew(number) ? "lamp" : "soft" }, (isNew(number) ? "New, one of " : "One of ") + num(inAll(number))))))
    ];
  }
  return { play };
}

// js/lib/rows.js
var NEARLY = 0.97;
function deal(count, rows, grows) {
  const weights = Array.from({ length: rows }, (_, i) => 1 / (1 + (grows - 1) * (rows > 1 ? i / (rows - 1) : 0))), all = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map((weight) => count * weight / all), dealt = exact.map(Math.floor), left = count - dealt.reduce((sum, many) => sum + many, 0);
  for (const i of exact.map((_, i2) => i2).sort((one, two) => exact[two] % 1 - exact[one] % 1).slice(0, left)) dealt[i]++;
  return dealt.sort((one, two) => two - one);
}
function inRows({ count, width, height, gap, least, most, under: under2 = 0, grows }) {
  function hang(rows, high) {
    const dealt = deal(count, rows, grows);
    if (!dealt.at(-1)) return null;
    const rest = (under2 + gap) * rows - gap - gap * dealt.reduce((sum, many) => sum + (many - 1) / many, 0), slope = dealt.reduce((sum, many) => sum + 1 / many, 0);
    const wide = Math.min(width, (high - rest) / slope, ...dealt.map((many) => most * many + gap * (many - 1)));
    return { dealt, wide, sizes: dealt.map((many) => (wide - gap * (many - 1)) / many), high: wide * slope + rest };
  }
  function below() {
    let last = null;
    for (let rows = 1; rows <= count && !(last?.sizes[0] >= least); rows++) last = hang(rows, Infinity) || last;
    return last;
  }
  const ways2 = Array.from({ length: count }, (_, i) => hang(i + 1, height)).filter(Boolean), largest = Math.max(...ways2.map(({ sizes }) => sizes[0]));
  const best = largest < least ? below() : ways2.filter(({ sizes }) => sizes[0] >= largest * NEARLY).reduce((one, two) => two.wide > one.wide ? two : one);
  const places = [], left = (width - best.wide) / 2;
  let y = Math.max((height - best.high) / 2, 0);
  best.dealt.forEach((many, row) => {
    const size = best.sizes[row];
    for (let i = 0; i < many; i++) places.push({ x: left + i * (size + gap), y, size });
    y += size + under2 + gap;
  });
  return { places, height: Math.max(best.high, 0) };
}

// js/art/poster.js
var SIZE2 = { width: 1080, height: 1350 };
var EDGE = 54;
var WALL = { x: EDGE, y: 372, width: SIZE2.width - 2 * EDGE, height: 850, gap: 7, least: 40, most: 200, grows: 1.6 };
var STAR = { x: 862, y: 176, wide: 330 };
var SHAPE = "#272d4a";
var display = (size) => `400 ${size}px "Bagel Fat One"`;
var text = (size, weight = 600) => `${weight} ${size}px Figtree`;
async function posterOf({ looks, lines, site }) {
  await document.fonts.ready;
  const canvas = Object.assign(document.createElement("canvas"), SIZE2), pen = canvas.getContext("2d"), side = document.createElement("canvas"), shade2 = side.getContext("2d");
  paintWater(pen, SIZE2);
  const { places } = inRows({ count: KINDS, ...WALL }), rarest2 = Math.max(...looks.keys());
  const calmer = pen.createLinearGradient(0, WALL.y - 90, 0, WALL.y + 60);
  calmer.addColorStop(0, TRENCH.ground + "00");
  calmer.addColorStop(1, TRENCH.ground + "c8");
  pen.fillStyle = calmer;
  pen.fillRect(0, WALL.y - 90, SIZE2.width, SIZE2.height);
  const glow = pen.createRadialGradient(STAR.x, STAR.y, 0, STAR.x, STAR.y, STAR.wide * 1.35);
  glow.addColorStop(0, TRENCH.glow + "9c");
  glow.addColorStop(1, TRENCH.glow + "00");
  pen.fillStyle = glow;
  pen.fillRect(0, 0, SIZE2.width, SIZE2.height);
  const images = await Promise.all(SPECIES.map(({ i }) => pictured(looks.get(i) || faceOf(i))));
  images.forEach((image, kind) => {
    const { x, y, size } = places[kind], wide2 = Math.ceil(size);
    if (looks.has(kind)) {
      pen.drawImage(image, WALL.x + x, WALL.y + y, size, size);
      return;
    }
    side.width = side.height = wide2;
    shade2.drawImage(image, 0, 0, wide2, wide2);
    shade2.globalCompositeOperation = "source-in";
    shade2.fillStyle = SHAPE;
    shade2.fillRect(0, 0, wide2, wide2);
    pen.drawImage(side, WALL.x + x, WALL.y + y, size, size);
  });
  pen.drawImage(images[rarest2], STAR.x - STAR.wide / 2, STAR.y - STAR.wide / 2, STAR.wide, STAR.wide);
  const write3 = (words2, x, y, font, color) => {
    pen.font = font;
    pen.fillStyle = color;
    pen.fillText(words2, x, y);
    return pen.measureText(words2).width;
  };
  const wide = write3(num(looks.size), EDGE - 4, 208, display(190), TRENCH.lamp);
  write3("of " + KINDS, EDGE + wide + 14, 208, display(74), TRENCH.ink);
  lines.filter(Boolean).forEach((line, i) => write3(line, EDGE, 262 + i * 40, text(28), i ? TRENCH.soft : TRENCH.ink));
  drawLogo(pen, { x: EDGE, y: SIZE2.height - 94, high: 58, ink: TRENCH.ink, lamp: TRENCH.lamp });
  pen.textAlign = "right";
  write3(site, SIZE2.width - EDGE, SIZE2.height - 54, text(27, 700), TRENCH.ink);
  return blobOf(canvas);
}

// js/ui/dialogs.js
var closesBeside = (dialog) => dialog.addEventListener("click", ({ target, clientX: x, clientY: y }) => {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (target === dialog && (x < left || x > right || y < top || y > bottom)) dialog.close();
});
var closeAll = () => {
  for (const dialog of $$("dialog[open]")) dialog.close();
};

// js/ui/show.js
var HERE2 = location.origin + location.pathname;
var SITE = FRAMED ? "" : location.host + location.pathname.replace(/\/(index\.html)?$/, "");
function createShow(dialog, { toast: toast2 }) {
  const title = el("h2", { id: "share-title" }), picture = el("img"), acts = el("div", { class: "acts" }), close = () => dialog.close(), closes = () => el("button", { class: "btn", onclick: close }, "Close");
  fill(dialog, title, picture, acts);
  closesBeside(dialog);
  let shown = "", turn2 = 0;
  return async function show2({ heading, name, alt, words: words2, part: part2 = "", size, make }) {
    const mine = ++turn2;
    title.textContent = heading;
    picture.removeAttribute("src");
    Object.assign(picture, { alt, ...size });
    dialog.style.setProperty("--shape", size.width / size.height);
    fill(acts, closes());
    if (!dialog.open) dialog.showModal();
    const file = await make();
    if (mine !== turn2) return;
    URL.revokeObjectURL(shown);
    picture.src = shown = URL.createObjectURL(file);
    const url = HERE2 + part2, parcel = { files: [new File([file], name, { type: file.type })], text: words2 + " " + url }, canShare = navigator.canShare?.(parcel);
    fill(acts, FRAMED ? el("p", { class: "soft small" }, "This is a preview. On the real page you can save the picture and post it.") : [
      canShare && el("button", { class: "btn main", onclick: () => navigator.share(parcel).catch(() => {
      }) }, "Share the picture"),
      el("a", { class: "btn", href: shown, download: name, onclick: () => toast2("Saved. Now add it to your post.") }, "Save the picture"),
      el("a", { class: "btn" + (canShare ? "" : " main"), target: "_blank", rel: "noopener", href: "https://x.com/intent/post?" + new URLSearchParams({ text: words2, url }) }, "Post on X")
    ], closes());
  };
}

// js/views/share.js
var PATIENCE3 = 2500;
function createShare({ world: world2, table: table3, show: show2 }) {
  return () => {
    const { log, numbers, account } = world2.look();
    if (!log.size) return;
    const rarest2 = SPECIES[Math.max(...log.standIn.keys())];
    return show2({
      heading: "Your 151",
      name: "siphons.png",
      size: SIZE2,
      alt: "All " + KINDS + " on a wall, and the " + log.size + " that you have caught are lit",
      words: "I have " + log.size + " of " + KINDS + " from the deep, and " + a(rarest2.name) + " is one of them. How deep can you go?",
      async make() {
        const owners = await Promise.race([world2.owners().catch(() => null), new Promise((done) => setTimeout(done, PATIENCE3))]), standing = owners && board(owners, { me: account });
        return posterOf({
          looks: new Map([...log.standIn].map(([kind, number]) => [kind, table3.row(number)])),
          site: SITE,
          lines: ["Rarest: " + rarest2.name + ", one of " + num(rarest2.count), standing?.mine ? "Place " + num(standing.mine.place) + " of " + num(standing.many) + " owners" : plural(numbers.length, "creature")]
        });
      }
    });
  };
}

// js/live/collect.js
var collecting = ({ wallet, busy }, deeds3) => wallet?.waiting > 0 ? { label: "Collect " + coins(wallet.waiting) + " HKT", does: deeds3.collect, main: true, off: busy } : null;
function yours(state, { deeds: deeds3, connect: connect2 }) {
  const { account, wallet, fromPots, dollars: price } = state, first = collecting(state, deeds3);
  if (!account) return { text: "Connect your wallet to see how much HKT waits for you.", act: { label: "Connect a wallet", does: connect2, main: true } };
  if (!wallet) return { text: "Looking into your wallet." };
  if (!first) return { text: "Nothing to collect right now." + (fromPots ? " Your creatures earn about " + coins(fromPots) + " HKT a day." : "") };
  return { amount: coins(wallet.waiting) + " HKT", text: "to collect, about " + dollars(wallet.waiting * price), act: { ...first, label: "Collect" } };
}

// js/ink/sign.js
var REASONS = {
  MaxTxExceeded: "That is more than one trade may carry. Take fewer at once.",
  SandwichBlocked: "One trade per wallet and second. Try again now.",
  InsufficientOutput: "The price moved while you were deciding. Try again.",
  PartialFill: "The price moved while you were deciding. Try again.",
  Expired: "That took too long. Try again.",
  TransferFailed: "This wallet does not hold enough.",
  InsufficientBalance: "This wallet does not hold enough.",
  InsufficientAllowance: "The trade is not allowed yet. Try again.",
  NotEnough: "There are not enough coins here for that.",
  FeeTooLow: "Pyth has just changed what a draw costs. Try again.",
  NotYours: "That one is not in this wallet any more.",
  InTheWater: "That one is back in the water already.",
  NoOtherOne: "All the others of its kind are held right now.",
  ZeroAmount: "There is nothing to collect.",
  LastRevealedTooOld: "Everybody is diving at once, and Pyth has to catch up. Try again in a few seconds."
};
var NOTHING = "Nothing happened. ";
var EXPLORER = "See it on the explorer";
var NEXT_BLOCK = 1100;
var PATIENCE4 = 3;
var CAUGHT_UP = 5e3;
var landed = -Infinity;
var wait3 = (ms) => new Promise((done) => setTimeout(done, ms));
var reason = (error) => refusal([error?.data?.data, error?.data].find((part2) => typeof part2 === "string"));
var byWallet = ({ code, message }) => code === -32002 || /already pending/i.test(message) ? "Your wallet has a question open already. Open it, answer that one, and press the button again." : "Your wallet did not send it" + (message ? ". It says: " + message.replace(/\s+/g, " ").trim().slice(0, 140).replace(/\.$/, "") : "") + ". Open it, make sure that it is on Ink, and press the button again.";
function explain(error) {
  if (declined(error)) return NOTHING + "You said no in your wallet.";
  const why = reason(error);
  if (REASONS[why]) return NOTHING + REASONS[why];
  if (/insufficient funds|out ?of ?funds|gas required exceeds/i.test(error?.message)) return NOTHING + "There is not enough ETH on Ink in this wallet.";
  if (error?.byWallet) return NOTHING + byWallet(error);
  if (error?.refused) return NOTHING + "Ink says no to this one" + (why ? " (" + why + ")." : ".");
  return NOTHING + "No answer from Ink right now. Try again in a moment.";
}
async function gasOf(rpc, transaction, room2) {
  for (let i = 0; ; i++) {
    try {
      return await rpc.rehearse(transaction, room2);
    } catch (error) {
      if (i === PATIENCE4 || reason(error) !== "SandwichBlocked") throw error;
    }
    await wait3(NEXT_BLOCK);
  }
}
async function firstThatWorks(rpc, from, transactions) {
  let problem;
  for (const { room: room2, ...transaction } of transactions) {
    try {
      return { ...transaction, gas: await gasOf(rpc, { from, ...transaction }, room2) };
    } catch (error) {
      problem = error;
    }
  }
  throw problem;
}
async function carryOut({ rpc, wallet }, transaction, say, late = "Somebody probably came first. Try again.") {
  let hash;
  try {
    say("Trying it out first, without sending anything.", { open: true });
    const ready = await firstThatWorks(rpc, wallet.account, [transaction].flat());
    const early = landed + CAUGHT_UP - performance.now();
    if (early > 0) {
      say("That one is through. Your wallet asks once more in a few seconds.", { open: true });
      await wait3(early);
    }
    say("Your wallet has it now. Sign it there.", { open: true });
    hash = await wallet.send(ready);
  } catch (error) {
    say(explain(error));
    return null;
  }
  const link2 = { href: transactionUrl(hash), label: EXPLORER };
  say("On its way.", { link: link2, open: true });
  const receipt = await rpc.receipt(hash);
  if (receipt?.worked) {
    landed = performance.now();
    return receipt;
  }
  say(receipt ? "It did not go through, so nothing changed. " + late : "Ink is taking its time. The explorer shows what became of it.", { link: link2 });
  return null;
}

// js/live/dives.js
var PACE = 700;
var OVER = 4;
var LATE3 = 25;
var HOUR = 3600;
var KEPT2 = "siphons.dives";
function createDives({ siphons }) {
  let trips = [], known = /* @__PURE__ */ new Set();
  let open = recall(KEPT2, []);
  const age = ({ at }) => Date.now() / 1e3 - at;
  function keep(now) {
    open = now;
    remember(KEPT2, open);
  }
  function finish(done) {
    trips = trips.filter((trip) => !done.includes(trip));
    for (const trip of done) trip.done(trip.up);
  }
  async function watch() {
    for (let idle = 0; trips.length; ) {
      await new Promise((done) => setTimeout(done, PACE));
      if (!trips.length) return;
      const now = await siphons.whoIsUp(trips[0].who).catch(() => null);
      if (!now) continue;
      for (const number of now.numbers) if (!known.has(number)) {
        known.add(number);
        trips.find(({ up, many }) => up.length < many)?.up.push(number);
      }
      idle = now.rising ? 0 : idle + 1;
      finish(trips.filter(({ up, many }) => up.length === many || idle === OVER));
    }
  }
  async function oldest(who, than, transaction) {
    for (const one of open.filter((one2) => one2.who === who && age(one2) > than)) if (await siphons.isOpen(one)) return transaction(one);
    return null;
  }
  return {
    /** A dive has gone through. before: the creatures of its diver until then. back: those that went into the water for it.
        Resolves to the numbers of the new ones as soon as they are up. */
    expect({ who, dives, before, back = [] }) {
      keep([...open, ...dives.map(({ draw: draw2, own }) => ({ who, draw: draw2, own, at: Date.now() / 1e3 }))]);
      if (!trips.length) known = new Set(before);
      for (const number of back) known.delete(number);
      return new Promise((done) => {
        trips.push({ who, many: dives.reduce((sum, { many }) => sum + many, 0), up: [], done });
        if (trips.length === 1) watch();
      });
    },
    /** Another wallet is on now. Nobody is waited for any more. */
    leave: () => finish([...trips]),
    /** rising: how many of a wallet are on the way. Whether an answer for them is { late, overdue }, overdue being so late
        that the dive can be called off. */
    waiting(who, rising) {
      if (!rising && open.some((one) => one.who === who)) keep(open.filter((one) => one.who !== who));
      const longest = Math.max(0, ...open.filter((one) => one.who === who).map(age));
      return { late: longest > LATE3, overdue: longest > HOUR };
    },
    /** The transaction that brings the oldest late one up. null when none is late any more. */
    help: (who) => oldest(who, LATE3, siphons.answer),
    /** The transaction that calls the oldest one off that can be called off, or null. */
    callOff: (who) => oldest(who, HOUR, siphons.giveUp)
  };
}

// js/live/earned.js
var AGAIN2 = 6e4;
var KEPT3 = "siphons.earned";
var WALLETS = 30;
var SETTLED = 60;
function createEarned({ coin, siphons, told: told2 }) {
  let whose = "", sent = null, asked = 0;
  const kept2 = () => {
    const all = recall(KEPT3, null);
    return all?.of === siphons.address ? all.wallets : {};
  };
  function keep(who, known) {
    const { [who]: _, ...others } = kept2();
    remember(KEPT3, { of: siphons.address, wallets: Object.fromEntries([...Object.entries(others).slice(1 - WALLETS), [who, known]]) });
  }
  async function sentTo(wallet) {
    const who = wallet.toLowerCase(), { sum, block } = kept2()[who] || { sum: 0, block: 0 }, age = coin.now() - coin.launchedAt;
    if (age < 0) throw Error("Ink has not been asked for the time yet");
    const { newest, paid } = await siphons.paid(who, block + 1, age);
    const settled = Math.max(newest - SETTLED, block), upTo = (last) => paid.reduce((all, one) => one.block <= last ? all + one.amount : all, sum);
    keep(who, { sum: upTo(settled), block: settled });
    return upTo(newest);
  }
  return {
    sentTo,
    /** The wallet of the visitor. It is asked for once. */
    async follow(who) {
      if (who !== whose) [whose, sent, asked] = [who, null, 0];
      if (!who || sent !== null || asked && performance.now() - asked < AGAIN2) return;
      asked = performance.now();
      const sum = await sentTo(who).catch(() => null);
      if (who === whose && sum !== null) {
        sent = sum;
        told2();
      }
    },
    /** With what still waits, or null while nobody knows. */
    total: (waiting) => sent === null ? null : sent + waiting,
    /** For what the visitor has just collected. */
    add(amount) {
      if (sent !== null) sent += amount;
    }
  };
}

// js/live/index.js
var FAST = 3e3;
var STEADY = 7e3;
var SLOWEST = 45e3;
var LEAST2 = 1;
var SPARE2 = 0.25;
var DUST = 2e-9;
var AT_ONCE2 = 200;
async function createLive({ ink: ink2, coin, siphons, table: table3, say, extra: extra2 = () => ({}) }) {
  const { wallet } = ink2, dives = createDives({ siphons }), changed = signal(), earned = createEarned({ coin, siphons, told: () => changed.emit(look2()) });
  let missed = 0, busy = false, ticket = 0;
  let now = null, sea2 = null, purse = null;
  async function see() {
    const who = wallet.account, mine = ++ticket;
    try {
      const [coinNow, { held, ...seaNow }, purseNow] = await Promise.all([coin.read(), siphons.read(), who && siphons.wallet(who)]);
      if (mine !== ticket) return;
      [now, sea2, purse] = [coinNow, { ...seaNow, water: readWater(held) }, purseNow || null];
      missed = 0;
      earned.follow(who);
    } catch (error) {
      if (!now) throw error;
      if (mine !== ticket) return;
      missed++;
    }
    changed.emit(look2());
  }
  const fromPots = () => purse?.waiting >= LEAST2 ? purse.waiting : 0, fromHookit = () => purse?.owed >= LEAST2 ? purse.owed : 0;
  function look2() {
    const numbers = purse?.numbers || [], account = wallet.account, rising = purse?.rising || 0;
    return describe({
      ...sea2,
      numbers,
      rankOf: table3.rankOf,
      change: purse?.change || 0,
      logged: numbers.length > 0,
      busy,
      rising,
      ...dives.waiting(account, rising),
      answers: !missed,
      account,
      coin: now,
      fee: coin.fee,
      opening: coin.opening(),
      dollars: now.dollars,
      wallet: purse && { ...purse, waiting: fromPots() + fromHookit() },
      earned: purse && earned.total(purse.waiting + purse.owed)
    });
  }
  const beat = createBeat(see, () => missed ? Math.min(STEADY * 2 ** (missed - 1), SLOWEST) : coin.opening().left > 0 ? FAST : STEADY);
  function turnOver() {
    purse = null;
    dives.leave();
    changed.emit(look2());
    beat.now();
  }
  async function move(job) {
    if (busy) return null;
    busy = true;
    changed.emit(look2());
    let result = null;
    try {
      result = await job(wallet.account);
    } catch (error) {
      say(explain(error));
    }
    busy = false;
    await beat.now();
    if (result !== null) say("");
    return result;
  }
  const sign = async (transaction, late) => carryOut(ink2, await transaction, say, late);
  async function goDown(who, transaction, { back, late } = {}) {
    const before = purse.numbers, receipt = await sign(transaction, late);
    if (!receipt) return null;
    const under2 = siphons.divesIn(receipt), many = under2.reduce((sum, { many: many2 }) => sum + many2, 0);
    return { many, up: many ? dives.expect({ who, dives: under2, before, back }).then(async (up) => {
      await beat.now();
      return up;
    }) : Promise.resolve([]) };
  }
  async function topUp(who, missing) {
    const needed = missing + DUST, { loose, allowed } = purse;
    if (loose < needed) {
      say("Whoever goes back burns " + part(sea2.toll) + " of a coin, and you have too little left over for that. Any amount from Hookit will do.", { link: { href: coinUrl(coin.token), label: "Get some on Hookit" } });
      return false;
    }
    const coins2 = Math.min(Math.max(needed, SPARE2), loose - DUST);
    if (allowed < coins2 && !await sign(siphons.allow(coins2)) || !await sign(siphons.dive(who, coins2, 0))) return false;
    await see();
    return true;
  }
  const first = wallet.account;
  await beat.now();
  wallet.changed.on(turnOver);
  if (wallet.account !== first) turnOver();
  return {
    changed,
    look: look2,
    see,
    coin,
    siphons,
    /** Nobody is looking any more. */
    stop: beat.stop,
    /** Somebody's creature of this kind on OpenSea, or '' while nobody has one. */
    marketUrl(kind) {
      const number = sea2.water.heldOf(kind);
      return number ? itemUrl(siphons.address, number) : "";
    },
    itemUrl: (number) => itemUrl(siphons.address, number),
    of: async (who) => (await siphons.whoIsUp(who)).numbers,
    earnedBy: async (who) => {
      const [sent, waiting] = await Promise.all([earned.sentTo(who), siphons.waits(who)]);
      return sent + waiting;
    },
    owners: async () => ownersOf(await siphons.holders()),
    reroll: (back) => move(async (who) => {
      const missing = () => 1 - back.length * (1 - sea2.toll) - purse.change;
      if (missing() > DUST && !await topUp(who, missing())) return null;
      return goDown(who, siphons.reroll(back, othersFor(back.length, look2())), { back });
    }),
    restyle: (number) => move(async (who) => {
      if (purse.change < sea2.toll && !await topUp(who, sea2.toll - purse.change)) return null;
      return goDown(who, siphons.restyle(number), { back: [number] });
    }),
    /** Throws these back and takes their coins out, with everything else that is left over here. Resolves to { coins }. */
    takeOut: (back) => move(async (who) => {
      const coins2 = back.length * (1 - sea2.toll) + purse.change;
      return await sign(siphons.surface(back, null, who)) ? { coins: coins2 } : null;
    }),
    // ---- what only the real world has
    /** Turns whole coins into creatures: those that are left over here, and those from the wallet. What does not make a whole
        one comes along, because rerolls need it. */
    bringUp: () => move(async (who) => {
      const { change, loose, allLoose, allowed } = purse, whole2 = Math.floor(change + loose + DUST), many = Math.min(whole2, AT_ONCE2);
      const [coins2, needed] = many === whole2 ? [allLoose, loose] : Array(2).fill(Math.max(many - change + DUST, 0));
      if (!many || !await siphons.isIntroduced() && !await sign(siphons.introduce()) || allowed < needed && !await sign(siphons.allow(allLoose))) return null;
      return goDown(who, siphons.dive(who, coins2, many));
    }),
    /** Brings everything that waits for the visitor, which can take two signatures. Resolves to HKT. */
    collect: () => move(async (who) => {
      let got = null;
      for (const [amount, transaction] of [[fromPots(), siphons.claim(who)], [fromHookit(), coin.collect(who)]]) {
        if (!amount) continue;
        if (!await sign(transaction)) break;
        earned.add(amount);
        got += amount;
      }
      return got;
    }),
    /** Brings an answer that Pyth is late with. Resolves to true. */
    help: () => move(async (who) => {
      const transaction = await dives.help(who).catch(() => {
        say("Pyth has not published this one yet. Try again in a minute.");
        return null;
      });
      return transaction && await sign(transaction, "It has probably come by itself.") ? true : null;
    }),
    /** Calls off a dive that has not been answered for an hour. Resolves to true. */
    callOff: () => move(async (who) => {
      const transaction = await dives.callOff(who);
      return transaction && await sign(transaction, "It has probably come by itself.") ? true : null;
    }),
    ...extra2({ rpc: ink2.rpc, coin, siphons, say, look: look2, move, sign, goDown })
  };
}

// js/live/convert.js
var ELSEWHERE = "Bought some, and they are not here? Then this is another wallet than the one you bought with. If you signed in at Hookit with an email, a phone or a social account, your coins are in a wallet inside Hookit, which no other page can reach. Send them to a wallet of your own, and convert them with that one.";
var wholeCoins = ({ wallet, change }) => wallet ? Math.floor(change + wallet.loose) : 0;
var enough = ({ numbers }, whole2) => "Your SIPHON is enough for " + (whole2 === 1 ? "one" : num(whole2)) + (numbers.length ? " more" : "") + (whole2 === 1 ? " creature" : " creatures");
var converting = (whole2, deeds3) => ({ label: "Convert " + (whole2 > AT_ONCE2 ? AT_ONCE2 + " of " + num(whole2) + " coins" : plural(whole2, "coin")), does: deeds3.bringUp, main: true });
var FULL = 1e3;
function onlyCreatures({ pots, dollars: price }) {
  const all = pots.reduce((sum, { inside }) => sum + inside, 0);
  return all >= FULL && coins(all) + " HKT are in the pots right now, " + dollars(all * price) + ". Only creatures get a share.";
}
var whereabouts = ({ wallet, change }) => (wallet.loose >= LEAST ? part(wallet.loose) + " is in your wallet. Another " + part(change) : "It") + " waits with your creatures, left over from converting and rerolling. Your wallet does not show it, but it is yours and counts.";
function ways(state, { deeds: deeds3, connect: connect2, hookit }) {
  const { account, wallet, change, numbers, rising, toll } = state, whole2 = wholeCoins(state), burned = Math.round(toll * 100) + "%";
  const left = account && wallet && !rising && change >= LEAST;
  return [{
    title: "Coins into creatures",
    fee: "0% fee",
    cost: "Only gas and the draw, together a few cents.",
    has: account && (!wallet ? "Looking into your wallet" : rising ? plural(rising, "creature") + " on the way up" : "You have " + part(change + wallet.loose) + " SIPHON"),
    where: left && whereabouts(state),
    text: "Every whole coin becomes a creature, drawn at random from all 151 species. It earns what a coin earns, and a share of the pots on top. HKT that your coins have earned already stays yours.",
    gain: onlyCreatures(state),
    acts: !account ? [{ label: "Connect the wallet you bought with", does: connect2, main: true }, hookit("Buy on Hookit")] : [whole2 ? converting(whole2, deeds3) : { ...hookit("Buy on Hookit"), main: true }, left && { label: "Take out " + part(change), does: () => deeds3.takeOut([]) }].filter(Boolean),
    note: account && wallet && !whole2 && !numbers.length ? ELSEWHERE : (whole2 > AT_ONCE2 ? "At most " + AT_ONCE2 + " go at a time, and after the first time your wallet only asks once. " : "") + "Your wallet asks twice: first it lets your coins in, then it converts them. It shows coins going out and nothing coming in. That is not a sale, because the creatures arrive about three seconds later."
  }, {
    title: "Creatures into coins",
    fee: burned + " fee",
    cost: "Burned for good, nobody gets it. One creature gives " + part(1 - toll) + " SIPHON.",
    has: account && wallet && "You have " + plural(numbers.length, "creature"),
    text: "The coins come into your wallet, to sell on Hookit or to convert again.",
    acts: numbers.length ? [{ label: "Pick who goes back", does: () => deeds3.letGo("coins"), main: !whole2 }] : [],
    note: "You pick them one by one, and nothing happens to the others. It burns a little so that nobody can flip for free until a rare one comes up. A creature can also be sold as it is, on OpenSea."
  }];
}

// js/live/deeds.js
var liveDeeds = ({ world: world2, deeds: deeds3, toast: toast2, sell }) => ({
  /** Brings coins from the wallet. Whoever comes up for them is shown. */
  bringUp: () => deeds3.dive(async () => {
    const dive = await world2.bringUp();
    if (!dive || dive.many) return dive;
    toast2("Everybody is diving at once, and Pyth has to catch up. Your coins wait here. Try again in a few seconds.");
    return null;
  }),
  takeOut: (numbers) => deeds3.make(() => world2.takeOut(numbers), ({ coins: coins2 }) => part(coins2) + (coins2 < 1 ? " of a coin is" : " coins are") + " in your wallet.", sell),
  collect: () => deeds3.make(world2.collect, (got) => coins(got) + " HKT are in your wallet."),
  help: () => deeds3.make(world2.help, () => "Done. They are up."),
  callOff: () => deeds3.make(world2.callOff, () => "Called off. The coins are here, and can bring up others.")
});

// js/live/reroll.js
var rerolling = (state, deeds3) => othersFor(state.doubles.length, state) > 0 ? { label: "Reroll my " + (state.doubles.length === 1 ? "double" : "doubles"), does: () => deeds3.letGo("others"), main: true } : null;

// js/live/guide.js
function guide(state, { deeds: deeds3, hookit, connect: connect2, leave, share: share3 }) {
  const { numbers, log, account, wallet, change, rising, late, overdue, toll, fromPots, dollars: price } = state;
  if (!account) return { title: "Got SIPHON?", text: "Connect the wallet you bought with, and convert your coins into creatures. One coin, one creature, and back whenever you like.", echoes: true, acts: [hookit("Buy on Hookit"), { label: "Connect a wallet", does: connect2, main: true }] };
  const get = (main) => ({ ...hookit(numbers.length ? "Trade on Hookit" : "Buy on Hookit"), main });
  const aside = [numbers.length > 0 && { label: "Share", does: share3 }, { label: "Disconnect " + short(account), does: leave }].filter(Boolean);
  if (!wallet) return { title: "Your collection", text: "Looking into your wallet.", aside, acts: [get(true)] };
  const waits = wallet.waiting > 0 && { ...collecting(state, deeds3), main: false, twice: true };
  if (rising) return {
    title: plural(rising, "creature") + " on the way up",
    aside,
    text: overdue ? "Pyth has not answered for more than an hour. The answer can still come, or you can bring it. Calling the dive off costs " + Math.round(toll * 100) + "% of a coin for each, like throwing back." : late ? "Pyth is taking longer than usual. Anybody can bring the number it has published, so you can, too." : "Who they are is being drawn right now.",
    acts: [overdue && { label: "Call it off", does: deeds3.callOff }, late && { label: "Bring them up", does: deeds3.help, main: true }, get(!late)]
  };
  const over = change + wallet.loose, whole2 = Math.floor(over);
  const up = whole2 > 0 && converting(whole2, deeds3);
  if (!numbers.length) return {
    title: whole2 ? num(whole2) + (whole2 === 1 ? " coin" : " coins") + " to convert" : over >= LEAST ? part(over) + " of a coin" : "Your collection is empty",
    text: whole2 ? "Each of them becomes a creature, any of the 151." : over >= LEAST ? "Another " + part(1 - over) + " make a creature." : "Buy any amount on Hookit with this same wallet. Every whole coin becomes a creature.",
    aside,
    acts: [waits, change >= LEAST && { label: "Take it out", does: () => deeds3.takeOut([]) }, get(!whole2), up]
  };
  const next = NEEDS.find((need) => log.size < need), again = next && rerolling(state, deeds3);
  return {
    title: longer(log.size === KINDS ? "All " + KINDS : log.size + " of " + KINDS, " species"),
    counts: true,
    text: [
      whole2 ? enough(state, whole2) + "." : fromPots ? "The pots pay you about " + coins(fromPots) + " HKT a day, " + dollars(fromPots * price) + "." : "",
      next && next - log.size + " more for the " + (next === NEEDS[0] ? "first deep" : "next") + " pot."
    ].filter(Boolean).join(" "),
    aside,
    acts: [waits, get(!whole2 && !again), up || again]
  };
}

// js/live/start.js
var firstSteps = () => [{ label: "Call a god", href: "low-gods/" }, { label: "Go to low tide", href: "low-tide/" }, { label: longer("Convert coins", " to creatures"), href: "#convert" }];

// js/live/open.js
async function openLive({ ink: ink2, coin, siphons, table: table3, sea: sea2, show: show2, toast: toast2, connect: connect2, pick, letGo: letGo2 }) {
  await ink2.wallet.resume();
  const hookit = (label) => ({ label, href: coinUrl(coin.token) }), more = hookit("Get more on Hookit");
  const world2 = await createLive({ ink: ink2, coin, siphons, table: table3, say: toast2 }), deeds3 = createDeeds({ world: world2, sea: sea2, toast: toast2, letGo: letGo2, reveal: (dive, before) => reveal.play(dive, before) });
  Object.assign(deeds3, liveDeeds({ world: world2, deeds: deeds3, toast: toast2, sell: hookit("Sell on Hookit") }));
  const share3 = createShare({ world: world2, table: table3, show: show2 }), reveal = createReveal($("#reveal"), { world: world2, table: table3, deeds: deeds3, share: share3, get: more, reroll: (state) => rerolling(state, deeds3), toast: toast2 });
  const onOpenSea = (number, label = "On OpenSea") => ({ label, href: world2.itemUrl(number) }), log = createLog($("#log"), { top: $("#try") });
  function none(state) {
    const { account, wallet, rising } = state;
    if (!account) return { text: "Connect your wallet to see everybody you hold, how rare they are, and how much HKT they have earned you. The page only reads its address, so there is nothing to sign. Or paste any address below, without a wallet.", act: { label: "Connect a wallet", does: connect2 } };
    if (!wallet || rising) return { text: rising ? "They are on the way up." : "Looking into your wallet." };
    const whole2 = wholeCoins(state);
    return whole2 ? { text: enough(state, whole2) + ", any of the 151.", act: converting(whole2, deeds3) } : { text: "Nobody is here yet. Buy any amount on Hookit with this same wallet, and convert every whole coin into a creature. " + ELSEWHERE, act: hookit("Buy on Hookit") };
  }
  return {
    world: world2,
    deeds: deeds3,
    share: share3,
    start: () => firstSteps(),
    ways: (state) => ways(state, { deeds: deeds3, connect: connect2, hookit }),
    collect: (state) => collecting(state, deeds3),
    yours: (state) => yours(state, { deeds: deeds3, connect: connect2 }),
    none,
    more: {
      missing(kind) {
        const href = world2.marketUrl(kind);
        return [{ label: "Look for one on OpenSea", href, off: !href }];
      },
      own: (number) => [{ label: longer("Convert back", " to a coin"), does: () => deeds3.takeOut([number]) }, onOpenSea(number, "Sell on OpenSea")],
      any: (number) => world2.look().water.held[number] ? [onOpenSea(number)] : []
    },
    underPots: () => "Half of what is in the first pot comes out within a day, and half of a deep one within ten days.",
    views: [
      createLatest($("#latest"), $("#latest-list"), { table: table3, onPick: pick }),
      createBoard($("#board"), { world: world2, table: table3, none, connect: connect2 }),
      createFacts({ list: $("#facts"), links: $("#links"), proof: $("#proof") }, { world: world2, toast: toast2 }),
      { draw: (state) => log.draw(state, guide(state, { deeds: deeds3, share: share3, connect: connect2, hookit, leave: ink2.wallet.leave })) }
    ]
  };
}

// art/deal.js
var HOME = 0.2;
var SKINS = { Ink: 14, Lagoon: 13, Deep: 12, Coral: 12, Kelp: 11, Bloom: 10, Abyss: 9, Crimson: 8, Slate: 5, Gold: 3, Pearl: 3, "Void Glass": 0 };
var WATER = {
  // where a species is seen most: two times out of three. The rest of the time anywhere.
  Sunlight: { Sunbeams: 5, "Coral Arch": 4, Kelp: 4, School: 3, Bloom: 2 },
  Twilight: { "Marine Snow": 5, School: 3, Sonar: 3, Bloom: 3, Eclipse: 2 },
  Midnight: { "Marine Snow": 4, Sonar: 3, Eclipse: 3, Vents: 3, Redacted: 1 },
  Abyss: { "Abyssal Plain": 5, Vents: 3, Eclipse: 2, Redacted: 2 },
  Trench: { Trench: 5, "Abyssal Plain": 2, Vents: 2, Redacted: 2 }
};
var ANYWHERE = 2;
var ODDS = {
  glints: { 0: 2800, 1: 933, 2: 400, 3: 178, 5: 89, 8: 44 },
  eyes: { Almond: 978, Void: 622, Eclipse: 444, Rings: 400, W: 400, Slit: 311, Ember: 267, Trio: 222, Diamonds: 222, Lens: 222, Redacted: 178, Static: 178 },
  brow: { Still: 1778, Curious: 933, Angry: 933, Lift: 800 },
  mouth: { Quiet: 1600, Level: 844, Smirk: 756, Hush: 444, Fangs: 444, Hook: 356 },
  markings: { None: 1022, Freckles: 933, Chromatophores: 711, Chevron: 667, Comet: 622, Starfield: 489 },
  appendage: { None: 2e3, Frill: 844, Fins: 622, Whiskers: 445, Bubbles: 311, Dish: 222 },
  arms: { Plain: 1422, Stripes: 933, Spots: 800, Suckers: 756, Scales: 533 },
  torso: { None: 1689, Crescent: 889, Speckle: 667, Scallop: 533, Barnacles: 355, Prism: 311 },
  crown: { None: 2311, Spines: 755, Lotus: 489, Diadem: 400, Comet: 311, Orbit: 178 },
  fx: { None: 3200, Plankton: 533, Sparks: 400, Diamond: 311 }
};
var JAWS = ["Ribbon Eel", "Moray", "Great White", "Megamouth", "Ghost Shark", "Sea Devil", "Goblin Shark", "Frilled Shark", "Cookiecutter", "Viperfish", "Gulper Eel", "Fangtooth", "Black Swallower", "Megalodon"];
var GRIN = "Whale Shark";
var TRAITS = ["skin", "backdrop", "glints", "eyes", "brow", "mouth", "markings", "appendage", "arms", "torso", "crown", "fx"];
var mouthOf = (species, mouth) => JAWS.includes(species) ? "Jaws" : species === GRIN && mouth !== "Fangs" ? "Smirk" : mouth;
var WATERS2 = [...new Set(Object.values(WATER).flatMap(Object.keys))];
var share = (odds) => {
  const sum = Object.values(odds).reduce((a2, b) => a2 + b);
  return Object.fromEntries(Object.entries(odds).map(([value, weight]) => [value, weight / sum]));
};
var oddsOf = ([, depth, home2]) => ({
  ...ODDS,
  skin: Object.fromEntries(Object.entries(share(SKINS)).map(([value, part2]) => [value, part2 * (1 - HOME) + (value === home2 ? HOME : 0)])),
  backdrop: Object.fromEntries(WATERS2.map((value) => [value, ANYWHERE + (WATER[ZONES.filter(([, from]) => depth >= from).at(-1)[0]][value] || 0)]))
});
function chance(seed) {
  const words2 = Array.from({ length: 8 }, (_, i) => parseInt(seed.slice(2 + i * 8, 10 + i * 8), 16));
  let [a2, b, c, d] = [0, 1, 2, 3].map((i) => words2[i] ^ words2[i + 4] | 0);
  const any = (n) => {
    const t = a2 + b + d | 0;
    d = d + 1 | 0;
    a2 = b ^ b >>> 9;
    b = c + (c << 3) | 0;
    c = (c << 21 | c >>> 11) + t | 0;
    return Math.floor((t >>> 0) / 4294967296 * n);
  };
  for (let i = 0; i < 16; i++) any(1);
  return any;
}
function deck(parts2, n, any) {
  const cards = Object.keys(parts2), have = Object.fromEntries(cards.map((card2) => [card2, 1]));
  for (let i = cards.length; i < n; i++) have[cards.reduce((best, card2) => parts2[card2] * n - have[card2] > parts2[best] * n - have[best] ? card2 : best)]++;
  const all = cards.flatMap((card2) => Array(have[card2]).fill(card2));
  for (let i = all.length - 1; i > 0; i--) {
    const j = any(i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
var showy = (row) => (row.glints >= 3) + (row.crown !== "None") + (row.fx !== "None") + ["Gold", "Pearl", "Void Glass"].includes(row.skin);
var crowded = (row) => /Crab$/.test(row.species) && (row.crown !== "None") + (row.eyes === "Trio") + ["Dish", "Bubbles"].includes(row.appendage) > 1;
var wrong = (row) => Math.max(showy(row) - 3, 0) + crowded(row);
var lookOf = (row) => TRAITS.map((key) => row[key]).join();
var SWAPS = ["crown", "fx", "glints", "skin", "eyes", "appendage"];
var PATIENCE5 = 5e3;
function family(species, any) {
  const n = COUNTS[species], [name] = DEX[species], odds = oddsOf(DEX[species]);
  const decks = TRAITS.map((key) => {
    const parts2 = {};
    for (const [value, part2] of Object.entries(share(odds[key]))) {
      const word2 = key === "mouth" ? mouthOf(name, value) : value;
      parts2[word2] = (parts2[word2] || 0) + part2;
    }
    return deck(parts2, n, any);
  });
  const rows = Array.from({ length: n }, (_, i) => Object.fromEntries([["species", name], ...TRAITS.map((key, k) => [key, key === "glints" ? +decks[k][i] : decks[k][i]])]));
  for (let round = 0; ; round++) {
    const looks = /* @__PURE__ */ new Set(), bad = rows.filter((row) => {
      const look2 = lookOf(row), again = looks.has(look2);
      looks.add(look2);
      return again || wrong(row);
    });
    if (!bad.length) return rows;
    if (round > PATIENCE5) throw Error("No fair deal for " + name);
    for (const one of bad) {
      const other = rows[any(n)], key = SWAPS[any(SWAPS.length)], before = wrong(one) + wrong(other);
      [one[key], other[key]] = [other[key], one[key]];
      if (wrong(one) + wrong(other) > before) [one[key], other[key]] = [other[key], one[key]];
    }
  }
}
function deal2(seed) {
  if (!/^0x[0-9a-f]{64}$/.test(seed)) throw Error("That is not a number from Pyth");
  const any = chance(seed);
  return DEX.flatMap((_, species) => family(species, any)).map((row, i) => ({ number: i + 1, ...row }));
}
var listOf = (rows) => ["number", "species", ...TRAITS].join() + "\n" + rows.map((row) => row.number + "," + row.species + "," + lookOf(row) + "\n").join("");

// js/model/table.js
var LABELS = {
  skin: "Skin",
  eyes: "Eyes",
  brow: "Brow",
  mouth: "Mouth",
  markings: "Markings",
  arms: "Pattern",
  torso: "Tattoo",
  appendage: "Extra",
  crown: "Crown",
  fx: "Effect",
  glints: "Glints",
  backdrop: "Water"
};
var TRAITS2 = Object.keys(LABELS);
var PLAIN2 = ["None", 0];
if (TRAITS2.length !== TRAITS.length) throw Error("A trait has no name");
function createTable(seed) {
  const rows = deal2(seed), row = (number) => rows[number - 1];
  if (rows.length !== SIZE || SPECIES.some(({ name, from, to }) => row(from).species !== name || row(to).species !== name)) throw Error("That is not a deal");
  let counts = null, ranks = null;
  function study() {
    const kinds = Array.from({ length: KINDS }, () => []);
    counts = Object.fromEntries(TRAITS2.map((key) => [key, /* @__PURE__ */ new Map()]));
    for (const one of rows) for (const key of TRAITS2) counts[key].set(one[key], (counts[key].get(one[key]) || 0) + 1);
    const score = (one) => TRAITS2.reduce((sum, key) => sum + Math.log2(SIZE / counts[key].get(one[key])), 0);
    ranks = new Uint16Array(SIZE + 1);
    for (const one of rows) kinds[speciesOf(one.number)].push([score(one), one.number]);
    for (const kind of kinds) kind.sort((a2, b) => b[0] - a2[0] || a2[1] - b[1]).forEach(([, number], i) => {
      ranks[number] = i + 1;
    });
  }
  const rankOf = (number) => {
    if (!ranks) study();
    return ranks[number];
  };
  return {
    row,
    /** Its place among its own kind, 1 being the one with the rarest looks. */
    rankOf,
    /** For sorting: the deeper they live the rarer they are, and among one kind it is the looks. */
    rarer: (one, two) => speciesOf(two) - speciesOf(one) || rankOf(one) - rankOf(two),
    /** { row, rank, traits: [{ label, value, share }] }: only the traits that one can see, share being how many of all have it. */
    about(number) {
      const one = row(number), rank = rankOf(number);
      return { row: one, rank, traits: TRAITS2.filter((key) => !PLAIN2.includes(one[key])).map((key) => ({ label: LABELS[key], value: String(one[key]), share: counts[key].get(one[key]) / SIZE })) };
    },
    /** Every value of a trait that somebody has, [value, how many], the rarest first. */
    values(key) {
      if (!counts) study();
      return [...counts[key]].sort((a2, b) => a2[1] - b[1]);
    },
    /** SHA-256 of the list of all of them, as 0x and 64 digits. The contract has it too, so anybody can compare. */
    async print() {
      return "0x" + Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(listOf(rows)))), (octet) => octet.toString(16).padStart(2, "0")).join("");
    }
  };
}

// js/route.js
var under = "";
var numberIn = (hash) => {
  const number = /^#\d{1,5}$/.test(hash) ? Number(hash.slice(1)) : 0;
  return number <= SIZE ? number : 0;
};
var write = (how, hash) => {
  try {
    history[how](null, "", location.pathname + location.search + hash);
  } catch {
  }
};
function goTo(name) {
  under = name && "#" + name;
  if (location.hash !== under) write("pushState", under);
}
var walletIn = (name) => /^0x[0-9a-f]{40}$/i.test(name) ? name.toLowerCase() : "";
function followPages(show2) {
  const go = () => {
    if (numberIn(location.hash)) return;
    under = location.hash;
    show2(under.slice(1));
  };
  addEventListener("popstate", go);
  if (numberIn(location.hash)) show2("");
  else go();
}
var linkTo = (name) => location.origin + location.pathname + "#" + name;
var pointAt = (number) => write("replaceState", "#" + number);
var pointAway = () => {
  if (numberIn(location.hash)) write("replaceState", under);
};
function follow(open) {
  const go = () => {
    const number = numberIn(location.hash);
    if (number) open(number);
  };
  addEventListener("hashchange", go);
  go();
}

// js/ui/answers.js
var showAnswers = (box2) => box2.addEventListener("toggle", ({ target }) => {
  if (target.open) target.scrollIntoView({ block: "nearest" });
}, true);

// js/ui/ask.js
function createAsk(dialog) {
  closesBeside(dialog);
  return (title, body, answers) => new Promise((done) => {
    const finish = (key) => {
      dialog.removeEventListener("close", onClose);
      dialog.close();
      done(key);
    };
    const onClose = () => {
      if (!dialog.open) finish("");
    };
    const shown = (part2) => typeof part2 === "string" ? el("p", {}, part2) : typeof part2 === "function" ? part2(finish) : part2;
    fill(
      dialog,
      el("h2", { id: "ask-title" }, title),
      [body].flat().filter(Boolean).map(shown),
      el("div", { class: "acts" }, answers.map(([key, label], i) => el("button", { class: "btn" + (i === answers.length - 1 ? " main" : ""), onclick: () => finish(key) }, label)))
    );
    dialog.addEventListener("close", onClose);
    dialog.showModal();
  });
}

// js/ui/connect.js
var refused = (error) => declined(error) || error?.code === 4100;
function createConnect({ wallet, wallets: wallets2, ask: ask2, toast: toast2 }) {
  return async () => {
    if (wallet.account) return true;
    const found2 = await wallets2();
    if (!found2.length) {
      await (FRAMED ? framed(ask2) : noWallet(ask2, toast2));
      return false;
    }
    const id = found2.length === 1 ? found2[0].id : await ask2("Which wallet?", "Your key stays inside it. This page can only ask it to sign.", found2.map(({ id: id2, name }) => [id2, name]));
    const chosen = found2.find((one) => one.id === id);
    if (!chosen) return false;
    try {
      await wallet.connect(chosen);
    } catch (error) {
      toast2(refused(error) ? "Not connected." : "That wallet did not answer. Open it and try again.");
    }
    return !!wallet.account;
  };
}
var BROWSERS = [
  { name: "Kraken Wallet", way: "tap Explore" },
  { name: "MetaMask", open: (page) => "https://link.metamask.io/dapp/" + page.replace(/^https?:\/\//, "") },
  { name: "Trust Wallet", way: "open the browser" },
  // its address only leads to its own page since version 26.47
  { name: "OKX Wallet", open: (page) => "https://web3.okx.com/download?deeplink=" + encodeURIComponent("okx://wallet/dapp/url?dappUrl=" + encodeURIComponent(page)) }
];
var phone = matchMedia("(pointer: coarse)");
var framed = (ask2) => ask2("This is not the real page", ["Somebody shows Siphons inside of their own page here. To be safe, wallets only connect on the page itself.", el("p", {}, el("a", { class: "btn main", href: location.href, target: "_blank", rel: "noopener" }, "Open " + location.host))], [["", "Close"]]);
async function copied(text2) {
  try {
    await navigator.clipboard.writeText(text2);
    return true;
  } catch {
    return false;
  }
}
async function noWallet(ask2, toast2) {
  const here = location.origin + location.pathname;
  const answer = await ask2("No wallet here", phone.matches ? [
    "On a phone this page has to be open inside your wallet. Pick yours:",
    (pick) => el("p", { class: "acts" }, BROWSERS.map(({ name, open }) => open ? el("a", { class: "btn", href: open(here), target: "_blank", rel: "noopener" }, name) : el("button", { class: "btn", onclick: () => pick(name) }, name))),
    "Rabby and any other wallet with a browser work, too. Copy the link and paste it there."
  ] : ["This browser has no wallet in it. Install one such as MetaMask or Rabby, then reload the page. On a phone, open this page inside your wallet."], [["copy", "Copy the link to this page"]]);
  if (!answer) return;
  const ready = await copied(here), wallet = BROWSERS.find(({ name }) => name === answer);
  if (wallet) await byHand(ask2, wallet, ready);
  else toast2(ready ? "Copied. Paste it into your wallet’s browser." : "This browser would not copy it.");
}
var byHand = (ask2, { name, way }, ready) => ask2("Open it in " + name, (ready ? `The link is copied. In ${name} ${way}, paste it into the search` : `In ${name} ${way}, enter ${location.host} in the search`) + ", and connect there.", [["", "Close"]]);

// js/ui/giants.js
var WHO = ["Leviathan", "Kraken", "Ghost Whale", "Megalodon", "Sperm Whale", "Whale Shark"];
var FIRST = 5e3;
var EVERY = [9e3, 24e3];
var CROSSING = [24e3, 38e3];
var between2 = ([least, most]) => least + Math.random() * (most - least);
function createGiants() {
  const image = el("img", { class: "giant", alt: "", "aria-hidden": "true" });
  document.body.prepend(image);
  function pass() {
    if (calm.matches || document.hidden) {
      next();
      return;
    }
    const name = WHO[Math.floor(Math.random() * WHO.length)], size = Math.min(innerWidth * 0.9, innerHeight * (0.7 + Math.random() * 0.4)), right = Math.random() < 0.5, y = Math.random() * innerHeight * 0.6 - size * 0.15;
    image.src = cutout(faceOf(SPECIES.findIndex((species) => species.name === name)));
    image.style.width = image.style.height = size + "px";
    const [from, to] = [-size - 60, innerWidth + 60], [a2, b] = right ? [from, to] : [to, from];
    image.animate([{ translate: a2 + "px " + y + "px" }, { translate: b + "px " + (y + (Math.random() - 0.5) * 220) + "px" }], { duration: between2(CROSSING), easing: "linear", fill: "both" }).finished.then(next, next);
  }
  const next = () => setTimeout(pass, between2(EVERY));
  setTimeout(pass, FIRST);
}

// js/ui/lamp.js
var REACH = { least: 190, most: 390, part: 0.27 };
var FOLLOWS = 80;
var WANDERS = 800;
var ROUND = 38e3;
var PATIENCE6 = 2600;
var SPREADS = 2.8;
var GRAIN = 768;
var EASE2 = 14;
var rgba = (hex2, alpha) => `rgba(${[1, 3, 5].map((i) => parseInt(hex2.slice(i, i + 2), 16)).join(", ")}, ${alpha})`;
function createLamp() {
  const light = el("div", { class: "lamplight", "aria-hidden": "true" }), dark = el("canvas", { class: "darkness", "aria-hidden": "true", width: GRAIN, height: GRAIN });
  const near2 = /* @__PURE__ */ new Set();
  let at = [innerWidth / 2, innerHeight / 2], pointer = null, moved = 0, way = null, along2 = 0, places = null, closest = null, running = 0, last = 0;
  document.body.prepend(light);
  document.body.append(dark);
  const reach2 = () => Math.min(Math.max(innerWidth * REACH.part, REACH.least), REACH.most);
  function cut() {
    const span2 = 2 * Math.max(innerWidth, innerHeight) + 80, pen = dark.getContext("2d"), middle = GRAIN / 2, shade2 = pen.createRadialGradient(middle, middle, 0, middle, middle, GRAIN * reach2() / span2);
    for (let i = 0; i <= EASE2; i++) {
      const t = i / EASE2;
      shade2.addColorStop(t, rgba(TRENCH.ground, t * t * (3 - 2 * t)));
    }
    pen.clearRect(0, 0, GRAIN, GRAIN);
    pen.fillStyle = shade2;
    pen.fillRect(0, 0, GRAIN, GRAIN);
    for (const [node, size] of [[dark, span2], [light, SPREADS * reach2()]]) {
      node.style.width = node.style.height = size + "px";
      node.style.margin = -size / 2 + "px";
    }
  }
  const survey = () => [...near2].map((node) => {
    const { left, top, width, height } = node.getBoundingClientRect();
    return { node, x: left + width / 2, y: top + height / 2, wide: width };
  });
  function shine() {
    light.style.translate = dark.style.translate = at[0].toFixed(1) + "px " + at[1].toFixed(1) + "px";
    places ||= survey();
    const far = reach2();
    let nearest = null, least = Infinity;
    for (const { node, x, y, wide } of places) {
      const away2 = Math.hypot(x - at[0], y - at[1]) - wide * 0.3, lit = away2 < far * 0.62;
      node.classList.toggle("lit", lit);
      if (lit && away2 < least) {
        least = away2;
        nearest = node;
      }
    }
    if (nearest !== closest) {
      closest?.classList.remove("closest");
      nearest?.classList.add("closest");
      closest = nearest;
    }
  }
  function goal(now, passed) {
    const wanders = way && !calm.matches;
    if (pointer && !(wanders && now - moved > PATIENCE6)) return [pointer, FOLLOWS];
    if (wanders) {
      along2 += passed / ROUND;
      return [way(along2), WANDERS];
    }
    return [way ? way(0) : [innerWidth / 2, innerHeight * 0.46], WANDERS / 4];
  }
  function frame(now) {
    const passed = Math.min(now - (last || now), 60), [to, pace] = goal(now, passed), part2 = calm.matches ? 1 : 1 - Math.exp(-passed / pace);
    last = now;
    at = at.map((v, i) => v + (to[i] - v) * part2);
    shine();
    const there = Math.hypot(to[0] - at[0], to[1] - at[1]) < 0.4;
    running = there && !(way && !calm.matches) ? 0 : requestAnimationFrame(frame);
    if (!running) last = 0;
  }
  const go = () => {
    running ||= requestAnimationFrame(frame);
  };
  function pickUp() {
    let best = Infinity;
    for (let i = 0; i < 48; i++) {
      const t = i / 48, [x, y] = way(t), away2 = Math.hypot(x - at[0], y - at[1]);
      if (away2 < best) {
        best = away2;
        along2 = t;
      }
    }
  }
  const lead = (to) => {
    pointer = to;
    moved = performance.now();
    go();
  };
  const leave = () => {
    pointer = null;
    if (way) pickUp();
    go();
  };
  addEventListener("pointermove", ({ clientX, clientY }) => lead([clientX, clientY]), { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  for (const type of ["pointerup", "pointercancel"]) addEventListener(type, ({ pointerType }) => {
    if (pointerType === "touch") leave();
  });
  document.addEventListener("focusin", ({ target }) => {
    if (!near2.has(target) || !target.matches(":focus-visible")) return;
    const { left, top, width, height } = target.getBoundingClientRect();
    lead([left + width / 2, top + height / 2]);
  });
  addEventListener("scroll", () => {
    places = null;
    go();
  }, { passive: true });
  addEventListener("resize", () => {
    places = null;
    cut();
    go();
  });
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle("awake", isIntersecting);
      if (isIntersecting) near2.add(target);
      else {
        near2.delete(target);
        target.classList.remove("lit", "closest");
      }
    }
    places = null;
    go();
  }, { rootMargin: "40px" });
  cut();
  return {
    /** These get the classes, and awake while they are on the screen. */
    watch(nodes) {
      for (const node of nodes) seen.observe(node);
    },
    /** Something has moved on the page. */
    look() {
      places = null;
      go();
    },
    /** dark: how dark it is outside of the light, from 0 to 1. way(part): where it goes when nobody leads it, for each part of
        the way around, in pixels of the window. Without one it stays in the middle. */
    set({ dark: deep, way: next = null }) {
      dark.style.opacity = deep;
      way = next;
      if (light.classList.contains("on")) {
        if (way) pickUp();
      } else {
        light.classList.add("on");
        if (way) at = way(0);
      }
      places = null;
      go();
    }
  };
}

// js/ui/pages.js
function createPages(pages2, links, { at }) {
  const turned = signal(), title = document.title, [first] = pages2;
  let open = null, now = null;
  function bring(link2) {
    const row = link2.parentNode, all = row.getBoundingClientRect(), one = link2.getBoundingClientRect();
    row.scrollLeft += one.left + one.width / 2 - all.left - all.width / 2;
  }
  function show2(name, from) {
    const part2 = name ? document.getElementById(at(name)) : null, page = part2?.closest(".page") || first, other = page !== open;
    if (other) {
      open = page;
      for (const one of pages2) one.hidden = one !== page;
      document.documentElement.dataset.page = page.id;
      document.title = page === first ? title : page.dataset.title + ", Siphons";
      for (const link2 of links) if (link2.hash === "#" + page.id) {
        link2.setAttribute("aria-current", "page");
        bring(link2);
      } else link2.removeAttribute("aria-current");
    }
    now = { page: page.id, name, part: part2 && part2 !== page ? name : "", from };
    turned.emit(now);
    if (part2 && part2 !== page) part2.scrollIntoView({ block: "start" });
    else scrollTo(0, 0);
    return page;
  }
  function go(name, from) {
    goTo(name === first.id ? "" : name);
    show2(name, from).querySelector("h1, h2")?.focus({ preventScroll: true });
  }
  document.addEventListener("click", (event) => {
    const link2 = event.target.closest?.('a[href^="#"]');
    if (!link2 || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const { left, top, width, height } = link2.getBoundingClientRect();
    go(link2.hash.slice(1), [left + width / 2, top + height / 2]);
  });
  return {
    turned,
    go,
    now: () => now,
    /** Opens what the address says, now and whenever it changes. */
    start: () => followPages((name) => {
      closeAll();
      show2(name);
    })
  };
}

// js/ui/shy.js
var SURE = 8;
var FROM = 60;
function createShy(root = document.documentElement) {
  let last = scrollY;
  addEventListener("scroll", () => {
    const at = Math.max(Math.min(scrollY, root.scrollHeight - innerHeight), 0);
    if (at && Math.abs(at - last) < SURE) return;
    root.classList.toggle("reading", at > last && at > FROM);
    last = at;
  }, { passive: true });
}

// js/ui/strip.js
function createStrip() {
  const probe = el("i", { class: "scrolls", "aria-hidden": "true" });
  document.body.append(probe);
  document.documentElement.style.setProperty("--scrollbar", probe.offsetWidth - probe.clientWidth + "px");
  probe.remove();
}

// js/ui/tall.js
var AGAIN3 = 250;
var TOUCH = matchMedia("(pointer: coarse)");
var floor = () => innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--foot")) || 0);
function createTall() {
  if (!TOUCH.matches) return;
  const line = el("i", { class: "end-of-window", "aria-hidden": "true" });
  let last = 0;
  document.documentElement.append(line);
  const look2 = () => {
    const seen = Math.round(line.getBoundingClientRect().bottom);
    if (!seen || seen === last || document.hidden) return;
    last = seen;
    document.documentElement.style.setProperty("--seen", seen + "px");
  };
  look2();
  setInterval(look2, AGAIN3);
  addEventListener("resize", look2);
}

// js/ui/toast.js
var SHORT = 2600;
var LETTER = 38;
var timer = 0;
var turn = 0;
function toast(message, { link: link2, open = false } = {}) {
  const box2 = $("#toast"), mine = ++turn;
  if (!message) {
    box2.classList.remove("up");
    return;
  }
  fill(box2, message, link2 && [" ", el("a", { href: link2.href, target: "_blank", rel: "noopener" }, link2.label)]);
  try {
    box2.hidePopover();
    box2.showPopover();
  } catch {
  }
  requestAnimationFrame(() => {
    if (mine === turn) box2.classList.add("up");
  });
  clearTimeout(timer);
  if (!open) timer = setTimeout(() => box2.classList.remove("up"), SHORT + message.length * LETTER);
}

// js/ui/water.js
var REACH2 = 0.4;
var MIDDLE = [0.5, 1];
var SPREAD = 760;
var TURN = 560;
var STEPS = 12;
var LIT = mix(TRENCH.cell, TRENCH.glow, 0.5);
var SWELL = 1.5;
function createWater(canvas) {
  const pen = canvas.getContext("2d"), ramp = Array.from({ length: STEPS + 1 }, (_, i) => mix(TRENCH.cell, LIT, i / STEPS));
  let cells = [], width = 0, height = 0, running = 0;
  function layout() {
    if (innerWidth === width && Math.abs(innerHeight - height) < 140) return;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    cells = layCells(width, height);
    for (const cell of cells) cell.rest = restSize(cell, { width, height, center: MIDDLE, reach: REACH2 });
    rest();
  }
  function paint(colorOf) {
    pen.clearRect(0, 0, width, height);
    drawCells(pen, cells, colorOf);
  }
  function rest() {
    cancelAnimationFrame(running);
    for (const cell of cells) cell.size = cell.rest;
    paint(() => TRENCH.cell);
  }
  addEventListener("resize", layout);
  layout();
  return {
    /** from: where the light starts, in pixels of the window. */
    ripple([x, y] = [width / 2, height]) {
      if (calm.matches || document.hidden) return;
      const span2 = Math.hypot(width, height), began = performance.now(), light = /* @__PURE__ */ new Map();
      const step2 = (now) => {
        let moving = false;
        for (const cell of cells) {
          const part2 = Math.min(Math.max((now - began - SPREAD * Math.hypot(cell.x - x, cell.y - y) / span2 - cell.grain * 130) / TURN, 0), 1), lit = Math.sin(Math.PI * part2);
          if (part2 < 1) moving = true;
          light.set(cell, Math.round(lit * STEPS));
          cell.size = cell.rest + lit * SWELL * (1 + cell.grain);
        }
        if (moving) {
          paint((cell) => ramp[light.get(cell)]);
          running = requestAnimationFrame(step2);
        } else rest();
      };
      cancelAnimationFrame(running);
      running = requestAnimationFrame(step2);
    }
  };
}

// js/views/address.js
function showAddresses({ first, both }, found2, { toast: toast2 }) {
  async function copy(address2) {
    try {
      await navigator.clipboard.writeText(address2);
      toast2("Copied: " + address2);
    } catch {
      toast2(address2);
    }
  }
  const one = (address2) => [el("span", { class: "ca-long" }, address2), el("span", { class: "ca-short" }, short(address2)), " ", el("button", { class: "plain", onclick: () => copy(address2) }, "Copy")];
  const name = el("abbr", { title: "Contract address" }, "CA");
  if (!found2) {
    fill(first, name, " ", el("span", { class: "soft" }, "Not live yet. It shows up right here the second it is."));
    fill(both, "There is none yet. It shows up here and on the first page by itself, seconds after the launch. Until then, any address that goes around is a fake.");
    return;
  }
  fill(first, name, " ", one(found2.coin));
  fill(both, el("span", { class: "ca" }, "The coin: ", one(found2.coin)), el("span", { class: "ca" }, "The creatures: ", one(found2.creatures)), "This page finds both on Ink by the wallet that launched them. Hookit and OpenSea show the same ones. Any other coin called Siphons is a copy.");
}

// js/lib/keep.js
function save(blob, name) {
  const url = URL.createObjectURL(blob), link2 = Object.assign(document.createElement("a"), { href: url, download: name });
  link2.click();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
}

// js/ui/swipe.js
var FAR = 46;
var STRAIGHT = 1.5;
function onSwipe(node, { left, right }) {
  let from = null;
  node.addEventListener("pointerdown", ({ pointerType, isPrimary, clientX, clientY }) => {
    from = pointerType === "touch" && isPrimary ? [clientX, clientY] : null;
  });
  node.addEventListener("pointercancel", () => {
    from = null;
  });
  node.addEventListener("pointerup", ({ clientX, clientY }) => {
    if (!from) return;
    const across2 = clientX - from[0], along2 = clientY - from[1];
    from = null;
    if (Math.abs(across2) >= FAR && Math.abs(across2) >= STRAIGHT * Math.abs(along2)) (across2 < 0 ? left : right)();
  });
}

// js/views/card.js
var TITLE = { id: "card-name", tabindex: -1, autofocus: true };
var BIBOS = 1111;
var TURNS = 8;
var TURN2 = 70;
var SKINS2 = Object.keys(v4Skins);
var some = (from) => from[Math.floor(Math.random() * from.length)];
function createCard(dialog, { table: table3, world: world2, deeds: deeds3, more, toast: toast2 }) {
  function any(kind2) {
    const { from, count } = SPECIES[kind2], all = Array.from({ length: count }, (_, i) => from + i), up = all.filter(state.shown);
    return some(up.length ? up : all);
  }
  const image = el("img", { alt: "" }), art = el("div", { class: "card-art" }, image), say = el("div", { class: "card-say" });
  fill(dialog, art, say);
  let kind = null, number = 0, which = 0, news = "", turning = false, state = null;
  function turn2(by) {
    kind = (kind + by + SPECIES.length) % SPECIES.length;
    number = which = 0;
    news = "";
    turning = false;
    pointAway();
    draw2();
    dialog.scrollTop = 0;
  }
  const swipe = (by) => () => {
    turn2(by);
    if (!calm.matches) image.animate([{ translate: 22 * by + "% 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2, .8, .3, 1)" });
  };
  onSwipe(dialog, { left: swipe(1), right: swipe(-1) });
  closesBeside(dialog);
  dialog.addEventListener("close", () => {
    if (!dialog.open) {
      kind = null;
      pointAway();
    }
  });
  const point = (one) => {
    if (!state.early) pointAt(one);
  };
  const press = (one) => act({ ...one, off: turning || one.off || state.busy });
  const leave = (does) => () => {
    dialog.close();
    does();
  };
  const other = (one) => press(one.does ? { ...one, does: leave(one.does) } : one);
  async function turnTo(coming) {
    const mine2 = kind;
    let there = false;
    turning = true;
    draw2();
    const last = Promise.resolve(coming).then((result2) => {
      there = true;
      return result2;
    });
    if (!calm.matches) for (let i = 0; i < TURNS || !there; i++) {
      image.src = portrait({ ...faceOf(mine2), skin: some(SKINS2) });
      await new Promise((done) => setTimeout(done, TURN2 + Math.min(i, TURNS) * 9));
    }
    const result = await last;
    turning = false;
    return kind === mine2 ? result : null;
  }
  function settle() {
    draw2();
    if (!calm.matches) image.animate([{ scale: 1.06, filter: "brightness(1.6)" }, { scale: 1, filter: "brightness(1)" }], { duration: 420, easing: "ease-out" });
  }
  const mine = () => state.numbers.filter((one) => speciesOf(one) === kind);
  const titled = (row) => row.skin + " " + row.species;
  async function onRestyle(old) {
    const before = table3.about(old), dive = await world2.restyle(old);
    if (!dive || kind === null) return;
    const [now] = await turnTo(dive.up) || [];
    if (kind === null || !now) {
      draw2();
      return;
    }
    const after = table3.about(now);
    which = mine().indexOf(now);
    news = now === old ? "There was no other one left, so it came back." : "The " + titled(before.row) + " is back in the water. Up came " + a(titled(after.row)) + ", rank " + after.rank + " instead of " + before.rank + ".";
    settle();
  }
  const lives = ({ depth }) => depth ? "Lives " + num(depth) + " m down." : "Lives on the surface.";
  const looks = (about) => about && [
    !state.early && el("p", { class: "lamp" }, "Rank " + about.rank + " of " + SPECIES[kind].count + " of its kind, by looks"),
    el("ul", { class: "traits" }, about.traits.map(({ label, value, share: share3 }) => el("li", {}, el("small", {}, label), el("span", {}, (share3 * 100).toFixed(share3 < 0.1 ? 1 : 0) + "%"), el("b", {}, value))))
  ];
  const plate = (one) => state.early ? el("p", { class: "soft small" }, "An example. The real ones show up as people bring them up.") : el(
    "p",
    { class: "card-keep soft small" },
    el("span", {}, "Number " + num(one) + (state.water.held[one] ? state.numbers.includes(one) ? ", yours." : ", held by somebody." : ", in the water."), one === BIBOS && " It glows for the " + num(BIBOS) + " Bibos."),
    !FRAMED && [" ", el("button", { class: "plain", onclick: async () => save(await pngOf(table3.row(one)), "siphon-" + one + ".png") }, "Save the picture"), " ", el("button", { class: "plain", onclick: () => copy(one) }, "Copy a link to it")]
  );
  async function copy(one) {
    try {
      await navigator.clipboard.writeText(linkTo(one));
      toast2("Copied. Whoever opens it sees this one.");
    } catch {
      toast2("Copying is blocked here. The address is " + linkTo(one));
    }
  }
  function burns() {
    const { toll, change, opening } = state, sinking = opening?.left > 0;
    return " That burns " + (sinking ? Math.round(toll * 100) + "% of a coin right now, and 5% from " + clock(opening.left) + " on." : "a twentieth of a coin.") + (change < toll ? " You have too little left over for that yet." : " You have " + part(change) + " left over for that.");
  }
  function drawOwn(species, numbers) {
    which = Math.min(Math.max(which, 0), numbers.length - 1);
    const one = numbers[which], others = state.water.of(kind), about = table3.about(one);
    if (!turning) image.src = portrait(about.row);
    return [
      el("h2", TITLE, el("span", {}, about.row.skin), " ", species.name),
      numbers.length > 1 && el("div", { class: "acts" }, numbers.map((_, i) => el("button", { class: "dot", "aria-label": "Number " + (i + 1) + " of " + numbers.length, "aria-current": i === which && "true", onclick: () => {
        which = i;
        news = "";
        draw2();
      } }))),
      looks(about),
      plate(one),
      news ? el("p", { class: "card-news", "aria-live": "polite" }, news) : el("p", { class: "soft small" }, others ? "Reroll its looks, and another " + species.name + " comes up instead, so you never lose the species. Or throw it back, and anybody can come up." + burns() : "All the others of its kind are held, so there is none to reroll into. Throw it back, and anybody can come up." + burns()),
      el("div", { class: "acts card-acts" }, press({ label: "Reroll its looks", does: () => onRestyle(one), main: true, off: !others }), press({ label: "Throw it back", does: leave(() => deeds3.reroll([one])) }), more.own(one).map(other))
    ];
  }
  const drawTurning = (species) => [el("h2", TITLE, species.name), el("p", { class: "lede" }, "Another one is on its way up."), el("p", { class: "soft" }, "Which one it is gets drawn right now.")];
  function drawMissing(species) {
    const { water: water2 } = state, there = water2.of(kind);
    image.src = cutout(faceOf(kind));
    return [
      el("h2", TITLE, species.name),
      el("p", { class: "lede" }, species.line),
      el("p", { class: "soft" }, lives(species) + " There are " + species.count + " of them."),
      el("p", {}, there ? num(species.count - there) + " are held, " + num(there) + " are in the water. " + (there * 2 > water2.size ? "The next dive will very likely bring one up." : "One dive in " + num(Math.round(water2.size / there)) + " brings one up.") : "All of them are held. Somebody has to let go of one, or sell it."),
      el("div", { class: "acts" }, more.missing(kind).map(other))
    ];
  }
  function drawUnseen(species) {
    image.src = cutout(faceOf(kind));
    return [
      el("h2", TITLE, species.name),
      el("p", { class: "lede" }, "Nobody can see this one yet."),
      el("p", { class: "soft" }, "Number " + num(number) + " is in the water. Its looks show as soon as somebody brings it up. Until then only the species is known: " + species.count + " of them, " + num(state.water.of(kind)) + " still down there."),
      el("div", { class: "acts" }, state.water.of(kind) < species.count && another(species))
    ];
  }
  const another = (species) => press({ label: "Another " + species.name, does: async () => {
    await turnTo();
    number = any(kind);
    point(number);
    settle();
  }, main: true });
  function drawAny(species) {
    const about = number && state.shown(number) ? table3.about(number) : null;
    if (!turning) image.src = portrait(about ? about.row : faceOf(kind));
    return [
      el("h2", TITLE, about && [el("span", {}, about.row.skin), " "], species.name),
      el("p", { class: about ? "soft" : "lede" }, species.line),
      about ? [looks(about), plate(number)] : el("p", { class: "soft" }, lives(species) + " There are " + species.count + " of them."),
      el("div", { class: "acts" }, another(species), number > 0 && more.any(number).map(other))
    ];
  }
  function draw2(next = state) {
    state = next;
    if (kind === null) return;
    const species = SPECIES[kind], numbers = mine(), missing = state.logged && !number && !numbers.length && !turning, unseen = number > 0 && !turning && !state.shown(number);
    art.classList.toggle("hidden", missing || unseen);
    refresh(
      say,
      el("p", { class: "kicker" }, species.number + ", " + WATERS[species.zone].name),
      missing ? drawMissing(species) : unseen ? drawUnseen(species) : turning && !number && state.logged ? drawTurning(species) : numbers.length && !number ? drawOwn(species, numbers) : drawAny(species),
      el("div", { class: "acts card-turn" }, [["Higher", () => turn2(-1)], ["Deeper", () => turn2(1)], ["Close", () => dialog.close()]].map(([label, does]) => el("button", { class: "btn", onclick: does }, label)))
    );
  }
  const open = () => {
    which = 0;
    news = "";
    turning = false;
    draw2(world2.look());
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  };
  return {
    draw: draw2,
    /** A species, the way it stands in your log. own: which one of yours first, if you have several. */
    openKind(one, own = 0) {
      kind = one;
      number = 0;
      open();
      if (own) {
        which = mine().indexOf(own);
        draw2();
      }
    },
    /** One certain creature. */
    openNumber(one) {
      kind = speciesOf(one);
      number = one;
      point(one);
      open();
    }
  };
}

// js/ui/fit.js
var NEARLY2 = 0.92;
function fit({ count, width, height, under: under2, gap, least, most }) {
  const across2 = (columns2) => (width - gap * (columns2 - 1)) / columns2, down = (rows) => (height - gap * (rows - 1)) / rows - under2;
  const ways2 = Array.from({ length: count }, (_, i) => ({ columns: i + 1, art: Math.floor(Math.min(across2(i + 1), down(Math.ceil(count / (i + 1))), most)) }));
  const largest = Math.max(...ways2.map(({ art }) => art));
  const last = ({ columns: columns2 }) => (count % columns2 || columns2) / columns2;
  if (largest >= least) return ways2.filter(({ art }) => art >= largest * NEARLY2).reduce((one, two) => last(two) >= last(one) ? two : one);
  const columns = Math.max(Math.floor((width + gap) / (least + gap)), 1);
  return { columns, art: Math.floor(across2(columns)) };
}
var ROOMY = { from: 132, under: 64 };
var TIGHT = { under: 36 };
function keepFit(box2, { count, sizes, changed }) {
  const room2 = document.createElement("i");
  room2.className = "room";
  box2.prepend(room2);
  function measure() {
    const { width: exact, height } = room2.getBoundingClientRect(), width = Math.floor(exact), many = count(), gap = parseFloat(getComputedStyle(box2).getPropertyValue("--gap"));
    if (!width || !many) return;
    const all = { count: many, width, height, gap, ...sizes(width) }, large = fit({ ...all, under: ROOMY.under }), roomy = large.art >= ROOMY.from, { art, columns } = roomy ? large : fit({ ...all, under: TIGHT.under });
    box2.classList.toggle("roomy", roomy);
    const across2 = columns > 1 ? (width - columns * art) / (columns - 1) : gap;
    box2.style.setProperty("--art", art + "px");
    box2.style.setProperty("--columns", columns);
    box2.style.setProperty("--across", (across2 < gap + 2 ? across2 : gap).toFixed(3) + "px");
    changed?.();
  }
  new ResizeObserver(measure).observe(room2);
  return measure;
}

// js/views/dealt.js
var COMES = { duration: 380, easing: "cubic-bezier(.2, .8, .3, 1)", fill: "backwards" };
var LATER = 45;
var createDealt = ({ table: table3, onPick }) => (number, { shown = true, words: words2 = "Number " + num(number), place = 0 } = {}) => {
  const kind = speciesOf(number), { skin, species } = shown ? table3.row(number) : { species: SPECIES[kind].name };
  const node = el("button", { class: "dealt" + (shown ? "" : " unseen"), onclick: () => onPick(number) }, lazy(() => shown ? portrait(table3.row(number)) : cutout(faceOf(kind))).image, el("b", {}, shown ? skin + " " + species : species), el("small", {}, words2));
  if (!calm.matches) node.animate([{ opacity: 0, translate: "0 26px", rotate: "3deg" }, { opacity: 1, translate: "0 0", rotate: "0deg" }], { ...COMES, delay: Math.min(place, 24) * LATER });
  return node;
};
var createBlank = (kind) => el("div", { class: "dealt unseen", "aria-hidden": "true" }, lazy(() => cutout(faceOf(kind))).image);

// js/views/collection.js
var PHONE = 500;
var SIZES = (width) => ({ least: width < PHONE ? 104 : 148, most: 300 });
var MANY2 = 240;
var BLANK = ["Hammerhead", "Octo", "Nautilus", "Angler", "Seahorse", "Kraken", "Moon Jelly", "Leviathan"];
var AGAIN4 = 3e4;
function createCollection(page, { pages: pages2, world: world2, table: table3, onOwn, onPick, share: share3, none, yours: yours2, deeds: deeds3, toast: toast2 }) {
  const title = el("h2", { tabindex: -1 }), about = el("div", { class: "aside-say" }), hand = el("div", { class: "hand fits", id: "hand-of" }), more = el("button", { class: "btn", hidden: true, onclick: () => {
    many += MANY2;
    draw2();
  } }, "Show more");
  const address2 = el("input", { placeholder: "0x…", autocomplete: "off", autocapitalize: "off", spellcheck: "false", maxlength: 60 }), finder = el("form", { class: "finder", onsubmit: lookUp }, el("label", {}, "Look into any wallet", el("span", {}, address2, el("button", { class: "btn" }, "Look"))));
  page.append(el("div", { class: "aside" }, title, about, finder), el("div", { class: "frame" }, hand, more));
  let state = null, whose = null, theirs = null, gave = null, asked = 0;
  let many = MANY2, cards = /* @__PURE__ */ new Map(), blanks = null, picked = null, want = "";
  const isOwn = () => !whose || whose === state.account || !world2.of;
  const dealt = createDealt({ table: table3, onPick: (number) => picked ? pick(number) : isOwn() ? onOwn(speciesOf(number), number) : onPick(number) });
  const measure = keepFit(hand, { count: () => cards.size, sizes: SIZES }), room2 = hand.firstChild;
  function turn2({ page: open, name }) {
    const next = open === page.id ? walletIn(name) : null;
    if (next !== whose) {
      whose = next;
      theirs = gave = picked = null;
      asked = 0;
      many = MANY2;
    }
    draw2();
  }
  function lookUp(event) {
    event.preventDefault();
    const wallet = walletIn(address2.value.trim());
    if (wallet) {
      address2.value = "";
      pages2.go(wallet);
    } else {
      address2.select();
      toast2("That is not an address. It starts with 0x and has 42 characters.");
    }
  }
  async function look2() {
    if (asked && performance.now() - asked < AGAIN4) return;
    asked = performance.now();
    const who = whose;
    world2.earnedBy(who).then((hkt) => {
      if (who === whose) {
        gave = hkt;
        draw2();
      }
    }, () => {
    });
    const found2 = await world2.of(who).catch(() => null);
    if (who !== whose) return;
    if (found2) {
      theirs = found2;
      draw2();
    } else asked = 0;
  }
  function letGo2(what) {
    if (!state.numbers.length) return;
    want = what;
    scrollTo(0, 0);
    pickThese(want === "others" ? state.doubles : []);
  }
  function pickThese(numbers) {
    picked = new Set(numbers.slice(0, MOST_BACK));
    draw2();
  }
  function pick(number) {
    if (picked.has(number)) picked.delete(number);
    else if (picked.size < MOST_BACK) picked.add(number);
    else toast2("At most " + MOST_BACK + " at a time.");
    draw2();
  }
  function stop() {
    picked = null;
    draw2();
  }
  const sends = (move) => async () => {
    if (await move([...picked])) stop();
  };
  const WANTS = {
    coins: {
      title: "Convert back to coins",
      ask: "Press everybody you want to convert back. Nothing happens to the others.",
      hint: "A rare one may bring more on OpenSea.",
      says: (many2, { toll, change }) => ["back into the water, which burns " + Math.round(toll * 100) + "% of " + (many2 === 1 ? "its coin. " : "their coins. ") + part(many2 * (1 - toll) + change) + " coins come into your wallet.", " You can sell them on Hookit."],
      label: (many2) => "Convert " + num(many2) + " back",
      does: (numbers) => deeds3.takeOut(numbers)
    },
    others: {
      title: "Reroll",
      ask: "Press everybody you want to throw back. Others come up for them, any of the 151.",
      hint: "Your doubles are on top, the rarest first.",
      says(many2, { toll, change }) {
        const others = Math.max(othersFor(many2, { toll, change }), 1), over = many2 * (1 - toll) + change - others;
        return ["back, which burns " + Math.round(toll * 100) + "% of " + (many2 === 1 ? "its coin, and another one comes" : "their coins, and " + num(others) + (others === 1 ? " other comes" : " others come")) + " up, any of the 151.", " " + (over >= LEAST ? part(over) + " SIPHON stays here for the next one. " : "") + (many2 === 1 ? "Press it again to keep it." : "Press the ones you want to keep.")];
      },
      label: (many2) => "Reroll " + num(many2),
      does: (numbers) => deeds3.reroll(numbers)
    }
  };
  function sayPicking({ numbers, doubles, busy, ...state2 }) {
    const { title: heading, ask: ask2, hint, says, label, does } = WANTS[want], chosen = picked.size;
    title.textContent = heading;
    refresh(
      about,
      chosen ? el("p", {}, el("b", {}, num(chosen) + " picked. "), chosen === 1 ? "It goes " : "They go ", longer(...says(chosen, state2))) : el("p", { class: "soft" }, ask2),
      el("div", { class: "acts" }, doubles.length > 0 && act({ label: "My doubles", does: () => pickThese(doubles) }), want === "coins" && act({ label: "All", does: () => pickThese([...numbers].sort(table3.rarer).reverse()) }), chosen > 0 && act({ label: "Nobody", does: () => pickThese([]) })),
      chosen > 0 && (want === "coins" || doubles.length > 0) && el("p", { class: "soft small" }, hint),
      el("div", { class: "acts" }, chosen > 0 && act({ label: label(chosen), main: true, off: busy, does: sends(does) }), act({ label: "Keep them all", does: stop }))
    );
  }
  async function copy(who) {
    try {
      await navigator.clipboard.writeText(linkTo(who));
      toast2("Copied. Whoever opens it sees this collection.");
    } catch {
      toast2("Copying is blocked here. The address is " + linkTo(who));
    }
  }
  function say(own, numbers, log) {
    const link2 = own ? state.account : whose, back = !own && act({ label: "Your own", href: "#" + page.id }), hkt = own ? state.earned : gave;
    const fact = (name, value, small) => [el("dt", {}, name), el("dd", {}, value, small && el("small", {}, small))], money = (name, hkt2) => fact(name, coins(hkt2), " about " + dollars(hkt2 * state.dollars));
    const mine = own && yours2(state), waits = mine?.amount && sayYours(mine);
    title.textContent = own ? "Your collection" : short(whose);
    if (!numbers.length) {
      const { text: text2, act: first } = own ? none(state) : { text: theirs ? "This wallet holds nobody right now." : "Looking into this wallet." };
      refresh(about, el("p", { class: "soft" }, text2), waits, hkt >= 1 && el("dl", { class: "tally" }, money("HKT earned", hkt)), el("div", { class: "acts" }, first && act({ main: !waits, ...first }), back));
      return;
    }
    const best = SPECIES[Math.max(...log.standIn.keys())], day = income(state.pots, { creatures: numbers.length, species: log.size });
    refresh(
      about,
      el("p", { class: "soft" }, (own ? "Your rarest is " : "Somebody else’s collection. The rarest in it is ") + a(best.name) + ", one of " + num(best.count) + "."),
      waits,
      el("dl", { class: "tally" }, typeof hkt === "number" && money("HKT earned", hkt), money("HKT a day", day), fact("Species", num(log.size), " of " + KINDS), fact("Creatures", num(numbers.length))),
      el("div", { class: "acts" }, own && [act({ label: "Make my poster", does: share3, main: !waits }), act({ label: "Pick and reroll", does: () => letGo2("others") }), act({ label: "Convert back to coins", does: () => letGo2("coins") })], link2 && act({ label: "Copy the link", does: () => copy(link2) }), back)
    );
  }
  function hang(numbers, log) {
    const twice = new Set(picked && want === "others" ? log.doubles.map(({ kind }) => kind) : []), below = (number) => twice.has(speciesOf(number)) ? 0 : 1;
    const order = [...numbers].sort((one, two) => below(one) - below(two) || table3.rarer(one, two)).slice(0, many), before = cards;
    blanks ||= new Map(SPECIES.filter(({ name }) => BLANK.includes(name)).map(({ i, name }) => [name, createBlank(i)]));
    cards = order.length ? new Map(order.map((number, place) => [number, before.get(number) || dealt(number, { words: "Rank " + num(table3.rankOf(number)) + " of " + num(SPECIES[speciesOf(number)].count), place })])) : blanks;
    for (const [key, node] of before) if (!cards.has(key)) node.remove();
    arrange(room2, [...cards.values()]);
    for (const [number, node] of cards) if (picked) node.setAttribute("aria-pressed", picked.has(number));
    else node.removeAttribute("aria-pressed");
    more.hidden = numbers.length <= many;
    measure();
  }
  function draw2(next = state) {
    state = next;
    if (whose === null || !state) return;
    const own = isOwn(), numbers = own ? state.numbers : theirs || [], log = own ? state.log : readLog(numbers, table3.rankOf);
    if (picked) {
      for (const number of picked) if (!numbers.includes(number)) picked.delete(number);
    }
    if (!own || !numbers.length) picked = null;
    page.classList.toggle("vacant", own && !numbers.length);
    page.classList.toggle("picking", !!picked);
    finder.hidden = !!picked || !world2.of;
    if (picked) sayPicking(state);
    else say(own, numbers, log);
    hang(numbers, log);
    if (!own) look2();
  }
  pages2.turned.on(turn2);
  turn2(pages2.now());
  return { draw: draw2, letGo: letGo2 };
}

// js/views/convert.js
var createConvert = (box2, { ways: ways2 }) => ({
  draw(state) {
    refresh(box2, ways2(state).map(({ title, fee, cost, has, where, text: text2, gain, acts, note }) => el(
      "section",
      { class: "way" },
      el("h3", {}, title),
      el("p", { class: "way-fee" }, el("b", {}, fee), el("span", {}, cost)),
      has && el("p", { class: "way-has" }, has),
      where && el("p", { class: "way-where" }, where),
      el("p", {}, text2),
      gain && el("p", { class: "way-gain" }, gain),
      acts.length > 0 && el("div", { class: "acts" }, acts.map((one) => act({ ...one, off: state.busy || one.off }))),
      el("p", { class: "soft small" }, note)
    )));
  }
});

// js/views/door.js
function createDoor(box2, { connect: connect2, go, collect }) {
  const mine = () => go("collection"), enter = async () => {
    if (await connect2()) mine();
  };
  return {
    draw(state) {
      const { account } = state, waits = collect(state);
      refresh(box2, waits && act(waits), act(account ? { label: short(account), title: "Your collection", does: mine } : { label: "Connect a wallet", title: "The page only reads its address. There is nothing to sign.", does: enter }));
    }
  };
}

// js/views/explorer.js
var HAND = 12;
var SIZES2 = { least: 104, most: 300 };
var range = (from, to) => Array.from({ length: to + 1 - from }, (_, i) => from + i);
var EVERYBODY = range(1, SIZE);
function createExplorer({ species, trait, number, deal: deal3, found: found2, hand }, { table: table3, onPick }) {
  keepFit(hand, { count: () => HAND, sizes: () => SIZES2 });
  const dealt = createDealt({ table: table3, onPick });
  let state = null, cards = [];
  let fitting = null;
  function prepare({ early }) {
    const choice = (value, text2) => el("option", { value }, text2);
    species.append(choice("", "Any species"), ...WATERS.map(({ name, species: species2 }) => el("optgroup", { label: name }, species2.map(({ i, name: name2, count }) => choice(i, name2 + ", " + count)))));
    trait.append(choice("", "Any trait"), ...Object.entries(LABELS).map(([key, label]) => el("optgroup", { label }, table3.values(key).map(([value, count]) => choice(key + "=" + value, label + ": " + value + (early ? "" : ", " + num(count)))))));
    number.closest("label").hidden = early;
  }
  function fits() {
    if (!species.value && !trait.value) return null;
    const { from, to } = species.value ? SPECIES[species.value] : { from: 1, to: SIZE }, at = trait.value.indexOf("="), key = trait.value.slice(0, at), value = trait.value.slice(at + 1);
    const all = range(from, to).filter((one) => !key || String(table3.row(one)[key]) === value);
    return { all: all.length, up: all.filter(state.shown).sort(table3.rarer) };
  }
  function atRandom() {
    const some2 = /* @__PURE__ */ new Map();
    for (const from of [EVERYBODY.filter(state.shown), EVERYBODY]) for (let tries = 0; tries < HAND * 8 && some2.size < HAND && from.length; tries++) {
      const one = from[Math.floor(Math.random() * from.length)], kind = speciesOf(one);
      if (!some2.has(kind)) some2.set(kind, one);
    }
    return [...some2.values()];
  }
  function words2() {
    const { water: water2, early } = state;
    if (early) return fitting && !fitting.all ? "There is no example of that." : "These are examples. The real ones show up one by one, as people bring them up.";
    if (!fitting) {
      const up2 = SIZE - water2.size;
      return (up2 ? (up2 === 1 ? "One" : num(up2)) + " of " + num(SIZE) + (up2 === 1 ? " is" : " are") + " up. The others show" : "Nobody is up yet. They show") + " their looks when somebody brings them up.";
    }
    const { all, up: { length: up } } = fitting;
    if (!all) return "Nobody looks like that.";
    return (all === 1 ? "Only one looks like that. " : num(all) + " look like that. ") + (!up ? "All still in the water, so nobody has seen them." : up === all ? "All of them are up, the rarest first." : num(up) + (up === 1 ? " is" : " are") + " up, the rarest first. The others show when they come up.");
  }
  function lay(one, place) {
    const shown = state.shown(one);
    return { one, shown, node: dealt(one, { shown, place, ...state.early && { words: "One of " + num(SPECIES[speciesOf(one)].count) } }) };
  }
  function show2(more) {
    const from = more ? cards.length : 0, next = (fitting ? fitting.up.slice(from, from + HAND) : atRandom()).map(lay);
    if (!more) {
      for (const { node } of cards) node.remove();
      cards = [];
    }
    cards.push(...next);
    hand.append(...next.map(({ node }) => node));
    tell();
  }
  function tell() {
    found2.textContent = words2();
    deal3.hidden = !!fitting && cards.length >= fitting.up.length;
    deal3.textContent = fitting ? "Show more" : "Show twelve more";
  }
  const ask2 = () => {
    fitting = fits();
    show2(false);
  };
  species.addEventListener("change", ask2);
  trait.addEventListener("change", ask2);
  deal3.addEventListener("click", () => show2(!!fitting));
  number.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const one = Math.round(Number(number.value.replace(/\D/g, "")));
    if (one >= 1 && one <= SIZE) onPick(one);
    else number.select();
  });
  return {
    draw(next) {
      const first = !state;
      state = next;
      if (first) {
        prepare(state);
        show2(false);
        return;
      }
      if (fitting) fitting = fits();
      cards.forEach((card2, i) => {
        if (state.shown(card2.one) !== card2.shown) {
          const now = lay(card2.one, 0);
          card2.node.replaceWith(now.node);
          cards[i] = now;
        }
      });
      tell();
    }
  };
}

// js/views/front.js
var TOLL = 0.05;
var fees = (toll) => el("span", { class: "fees" }, "Coins into creatures: 0% fee. Back into coins: " + Math.round(toll * 100) + "%.");
var later = () => el("span", {}, " ");
var offer = (acts, steps) => refresh(acts, steps.map((one, i) => act({ ...one, main: !i })));
function sayFirst(when, acts, steps) {
  refresh(when, fees(TOLL), later(), later());
  when.hidden = false;
  offer(acts, steps);
}
function createFront(when, acts, { live: live2, start }) {
  function before() {
    if (!OPENS) return [];
    const left = new Date(OPENS) - Date.now();
    return [el("span", {}, left > 0 ? "Opens " + moment(new Date(OPENS)) + ", your time, in " + span(left / 864e5) + ". " : "It opens any minute now. This page finds the coin by itself. ", el("a", { href: "#ready" }, "Get ready"))];
  }
  function now({ water: water2, opening, coin, toll }) {
    const out = SIZE - water2.size;
    return [
      fees(toll),
      el("span", {}, !out ? "All 10,000 are still in the water." : (out === 1 ? "One is out." : num(out) + " are out.") + (water2.size ? " Any of the other " + num(water2.size) + " can be next." : "")),
      el("span", {}, opening.left ? "The fee is " + opening.fee.toFixed(0) + "% right now, and 3% in " + clock(opening.left) + "." : num(coin.forSale) + " coins are left in the pool.")
    ];
  }
  return {
    draw(state) {
      const lines = live2 ? now(state) : before();
      refresh(when, lines);
      when.hidden = !lines.length;
      offer(acts, start());
    }
  };
}

// js/views/gods.js
var GLOWS = ["#73fff2", "#a6ff91", "#83f7ff", "#ff779e", "#ff779e", "#ff7857", "#f7a6ff", "#73fff2", "#fff58d", "#ff7857", "#8ceaff", "#83f7ff", "#fff58d", "#a6ff91"];
var look = () => el("i", { style: "background-image: url(low-gods/around.png)" });
var god = (i) => ({ name: "Low Gods", pick: () => {
  location.href = "low-gods/";
}, node: el("span", { class: "god drifts", style: `--i:${i};--shines:${GLOWS[i]}` }, look(), look(), look()) });

// js/views/home.js
var AROUND = [
  ["Hammerhead", "Gulper Eel", [12, 41, 36], [25, 40, 48]],
  ["Kraken", "Kraken", [88, 44, 38], [76, 52, 52]],
  ["Octo", "Dumbo Octopus", [77.5, 15, 23], [48, 84, 24]],
  ["Phantom Jelly", "Phantom Jelly", [23, 15, 23], [51, 15, 24]],
  ["Angler", "Angler", [9.5, 78, 26], [90, 92, 21]],
  ["Ghost Whale", "Ghost Whale", [92.5, 82, 30], [11, 88, 22]],
  ["Siphonophore", "Siphonophore", [27, 77, 19], [91, 10, 17]],
  ["Traveler", "Traveler", [73, 78, 22]],
  ["Seahorse", "Firefly Squid", [94.5, 13, 14], [8, 6, 14]],
  ["Blue Dragon", "Ghost Shark", [5, 12, 17]],
  ["Viperfish", "Viperfish", [39, 7, 14]],
  ["Sun Star", "Firework Jelly", [61, 7, 12]],
  ["Clownfish", "Hatchetfish", [40.5, 84, 9], [51, 48, 10]],
  ["Dumbo Octopus", "Barreleye", [59, 83, 13]]
];
var DAY = [6, 19];
var TIGHT2 = [30, 70];
var HIGH = matchMedia("(max-aspect-ratio: 27/20)");
function createHome(box2, tide, { lamp: lamp2, onPick, guest }) {
  const hour = (/* @__PURE__ */ new Date()).getHours(), night = hour < DAY[0] || hour >= DAY[1];
  tide.textContent = night ? "Night where you are. The deep ones have come up." : "Day where you are. The deep ones come up after dark.";
  const creature = (name) => {
    const { i: kind } = SPECIES.find((species) => species.name === name);
    return { name, node: el("img", { class: "drifts", src: face(kind), alt: "", draggable: "false" }), pick: () => onPick(kind) };
  };
  const nodes = AROUND.map(([byDay, atNight, [x, y, w], [tx, ty, tw] = []], i) => {
    const { name, node, pick } = guest ? guest(i) : creature(night ? atNight : byDay);
    return el(
      "button",
      { class: "swimmer" + (tw ? "" : " wide-only") + (x > TIGHT2[0] && x < TIGHT2[1] ? " tight" : ""), "aria-label": name, onclick: pick, style: `--x:${x};--y:${y};--w:${w};--tx:${tx};--ty:${ty};--tw:${tw};--late:${(-i * 1.7).toFixed(1)}s;--near:${(w / 24).toFixed(2)}` },
      el("span", { class: "sways" }, node)
    );
  });
  box2.append(...nodes);
  lamp2.watch(nodes);
  new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width) return;
    box2.style.setProperty("--u", (HIGH.matches ? Math.min(width, height * 1.55) : Math.min(width * 0.62, height * 1.09)) / 100 + "px");
    lamp2.look();
  }).observe(box2);
  let waiting = 0;
  if (!calm.matches) addEventListener("pointermove", ({ pointerType, clientX, clientY }) => {
    if (pointerType !== "mouse" || waiting || !box2.offsetParent) return;
    waiting = requestAnimationFrame(() => {
      waiting = 0;
      box2.style.setProperty("--px", (2 * clientX / innerWidth - 1).toFixed(3));
      box2.style.setProperty("--py", (2 * clientY / innerHeight - 1).toFixed(3));
    });
  }, { passive: true });
  return {
    /** Where the lamp goes by itself: once around the words, or up and down above them, past everybody. */
    way(part2) {
      const { top, height } = box2.getBoundingClientRect(), turn2 = 2 * Math.PI * part2;
      return HIGH.matches ? [innerWidth * (0.5 - 0.27 * Math.cos(turn2)), top + height * (0.5 + 0.3 * Math.sin(2 * turn2))] : [innerWidth * (0.5 - 0.37 * Math.cos(turn2)), top + height * (0.45 - 0.34 * Math.sin(turn2))];
    }
  };
}

// js/views/origin.js
var link = (href, text2) => el("a", { href, target: "_blank", rel: "noopener" }, text2);
var step = (title, text2, ...more) => el("li", {}, el("h3", {}, title), el("p", {}, text2), more);
function createOrigin(list, note, { siphons, world: world2, table: table3, toast: toast2 }) {
  if (!siphons) {
    fill(
      list,
      step("First the code", "What deals the traits and draws every creature goes onto Ink before the launch. Its address follows from the code, so it is known already.", el("p", { class: "origin-print", title: LOOKS_AT }, short(LOOKS_AT), el("small", {}, "This is where it will lie"))),
      step("Then one number", "Pyth draws it, once. Nobody can know it before or choose it, and whoever asked again would end up at another address."),
      step("And so everybody", "All 10,000 looks follow from the two. The contract keeps the fingerprint of the list, and this page checks it.")
    );
    fill(note, "Until then the portraits here are examples.");
    return;
  }
  const { address: address2, seed, draw: draw2, list: print } = siphons.looks, there = address2.toLowerCase() === LOOKS_AT, result = el("p", { class: "origin-print" }, "Dealing all of them again to compare.");
  const get = el("button", { class: "plain", onclick: fromInk }, "Save a page that only Ink has drawn");
  fill(
    list,
    step("First the code", "What deals the traits and draws every creature lay on Ink before anybody knew the number. Its address follows from the code and was public before.", el("p", { class: "origin-print" + (there ? " same" : "") }, link(addressUrl(address2), short(address2)), el("small", {}, there ? "Exactly where it had to be" : "Not where it had to be, so do not trust it"))),
    step("Then one number", "Pyth drew it, once. Nobody could know it before or choose it, and whoever had asked again would have ended up at another address.", el("p", { class: "origin-print", title: seed }, short(seed), el("small", {}, "Draw " + num(draw2)))),
    step("And so everybody", "All 10,000 looks follow from the two. The contract keeps the fingerprint of the list, SHA-256.", result)
  );
  fill(note, "The contract can also draw them itself, from nothing but what lies on Ink.", el("span", { class: "acts" }, !FRAMED && get, el("a", { href: CODE, target: "_blank", rel: "noopener", class: "plain" }, "The code, and a tool that checks all of this")));
  table3.print().then((mine) => {
    const same2 = mine === print;
    result.classList.toggle("same", same2);
    fill(result, short(print), el("small", {}, same2 ? "This page has just dealt all of them again and got the same" : "This page got something else, so do not trust it"));
    result.title = print;
  });
  async function fromInk() {
    const { shown } = world2.look(), up = Array.from({ length: SIZE }, (_, i) => i + 1).filter(shown), number = up[Math.floor(Math.random() * up.length)];
    if (!number) {
      toast2("Nobody is up yet, and nobody gets to see the others.");
      return;
    }
    get.disabled = true;
    try {
      save(new Blob([await siphons.drawnByInk(number)], { type: "text/html" }), "siphon-" + number + ".html");
      toast2("That is number " + num(number) + ". The file needs nothing and nobody to draw it.");
    } catch {
      toast2("Ink did not answer. Try again in a moment.");
    }
    get.disabled = false;
  }
}

// js/views/pots.js
function createPots(list, foot, note) {
  function words2(pot, { early, inside, shares, mine, short: short2 }) {
    if (early) return pot ? "Every trade fills it for everybody who gets that far." : "Every trade fills it, and every creature gets the same.";
    if (!shares) return pot ? "Nobody is this deep yet, so it only fills." : "Nobody holds a creature yet, so it only fills.";
    const all = coins(flow(pot, inside, 1) / shares) + " HKT a day for each of " + (shares === 1 ? "one creature." : num(shares) + " creatures.");
    return mine ? all + " " + (mine === 1 ? "One of them is yours." : num(mine) + " of them are yours.") : pot && short2 ? all + " You are " + short2 + " species short." : all;
  }
  return {
    draw(state) {
      const { early, logged, pots, who, dollars: price } = state, most = Math.max(...pots.map(({ inside }) => inside), 1);
      refresh(list, pots.map(({ inside, shares }, pot) => {
        const need = pot ? NEEDS[pot - 1] : 1, mine = sharesIn(pot, who);
        return el(
          "li",
          { class: "pot" + (mine ? " mine" : "") + (shares ? " open" : "") },
          el("div", { class: "pot-need" }, el("b", {}, need), el("small", {}, !pot ? "creature" : need === 151 ? "every species" : "species")),
          el("div", { class: "pot-glass", "aria-hidden": "true" }, el("i", { style: `height:${8 + 84 * Math.sqrt(inside / most)}%` })),
          !early && el("p", { class: "pot-inside" }, el("b", {}, coins(inside)), " HKT", el("small", { class: "soft" }, dollars(inside * price))),
          el("p", { class: "pot-when" }, mine ? "You share it" : pot ? "For " + need + " species" : "For everybody"),
          el("p", { class: "soft small" }, words2(pot, { early, inside, shares, mine, short: logged ? need - who.species : 0 }))
        );
      }));
      refresh(foot, note(state));
    }
  };
}

// js/views/ready.js
var ENOUGH = { ETH: 2e-3, HKT: 600 };
var stamp = (date) => date.toISOString().replace(/[-:]|\.\d+/g, "");
function calendar() {
  const event = (at, minutes, title) => ["BEGIN:VEVENT", "UID:" + stamp(new Date(at)) + "@siphons", "DTSTAMP:" + stamp(/* @__PURE__ */ new Date()), "DTSTART:" + stamp(new Date(at)), "DTEND:" + stamp(new Date(+new Date(at) + minutes * 6e4)), "SUMMARY:" + title, "URL:" + location.origin + location.pathname, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + title, "TRIGGER:-PT10M", "END:VALARM", "END:VEVENT"];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Siphons//EN", ...event(OPENS, 60, "Siphons opens"), "END:VCALENDAR"];
  return URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar" }));
}
function createReady(section, { wallet, connect: connect2, purse }) {
  const title = el("h2", { tabindex: -1 }, "Be ready on " + new Date(OPENS).toLocaleString("en-US", { weekday: "long" })), list = el("ol", { class: "needs" });
  const go = el("button", { class: "btn main", onclick: async () => {
    await connect2();
    look2();
  } }), save2 = el("a", { class: "btn", href: calendar(), download: "siphons.ics" }, "Add to calendar");
  fill(section, title, el("p", { class: "soft measure" }, "It opens " + moment(new Date(OPENS)) + ", your time. Whoever has these three things by then only has to press one button."), list, el("div", { class: "acts" }, go, save2));
  let has = null;
  const step2 = (done, name, more) => el("li", { class: done ? "done" : "" }, el("b", {}, name), el("span", { class: "soft" }, more));
  function draw2() {
    const { account } = wallet, enough2 = has && Object.keys(ENOUGH).some((kind) => has[kind] >= ENOUGH[kind]);
    fill(
      list,
      step2(!!account, "A wallet", account ? short(account) + " is connected." : "MetaMask, Rabby or any other. On a phone, open this page inside it."),
      step2(!!account, "Ink", account ? "Your wallet knows the way." : "The network it runs on. Connecting adds it to your wallet."),
      step2(enough2, "ETH or HKT on Ink", has ? ether(has.ETH) + " ETH and " + coins(has.HKT) + " HKT are there." + (enough2 ? "" : " That is not enough for a whole creature yet, but any amount works.") : ["Either will do, and any amount. ", el("a", { href: BRIDGE_HELP, target: "_blank", rel: "noopener" }, "How to get ETH onto Ink")])
    );
    go.textContent = !account ? "Connect and check" : "Check again";
  }
  async function look2() {
    has = wallet.account ? await purse(wallet.account).catch(() => null) : null;
    draw2();
  }
  wallet.changed.on(look2);
  look2();
}

// js/model/names.js
var ALSO = {
  "Man o' War": ["portuguese man o' war"],
  "Clownfish": ["clown fish"],
  "Anemone": ["sea anemone"],
  "Starfish": ["sea star"],
  "Pufferfish": ["puffer fish", "puffer"],
  "Urchin": ["sea urchin"],
  "Cleaner Shrimp": ["shrimp"],
  "Sea Turtle": ["turtle"],
  "Garden Eels": ["garden eel"],
  "Ribbon Eel": ["eel"],
  "Moray": ["moray eel"],
  "Box Jelly": ["box jellyfish"],
  "Moon Jelly": ["moon jellyfish"],
  "Octo": ["octopus"],
  "Cuttle": ["cuttlefish"],
  "Jelly": ["jellyfish"],
  "Great White": ["great white shark", "shark"],
  "Megamouth": ["megamouth shark"],
  "Hammerhead": ["hammerhead shark"],
  "Orca": ["killer whale"],
  "Nessie": ["loch ness monster"],
  "Salps": ["salp"],
  "Whale": ["blue whale"],
  "Venus Basket": ["venus' flower basket"],
  "Isopod": ["giant isopod"],
  "Ghost Shark": ["chimaera"],
  "Blobfish": ["blob fish"],
  "Cookiecutter": ["cookiecutter shark"],
  "Angler": ["anglerfish"],
  "Dumbo Octopus": ["dumbo"],
  "Phantom Ray": ["manta", "manta ray"],
  "Snailfish": ["snail fish"],
  "Hippocamp": ["hippocampus"],
  "Siren": ["mermaid"],
  "Traveler": ["time traveler", "diver"]
};
var plain = (text2) => text2.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim();
var CALLED = SPECIES.map(({ name }) => [name, ...ALSO[name] || []].map(plain));
function named(text2) {
  const part2 = plain(text2);
  return part2 ? SPECIES.filter(({ i }) => CALLED[i].some((name) => name.includes(part2))).map(({ i }) => i) : [];
}
var called = (text2) => CALLED.findIndex((names) => names.includes(plain(text2)));
var spelled = CALLED.flat().sort((one, two) => two.length - one.length).map((name) => name.replaceAll("'", "['’]").replaceAll(" ", "[ \\u00a0]").replace(/y$/, "(?:y|ie)"));
var NAME2 = "(^|[^\\p{L}\\p{N}])((?:" + spelled.join("|") + ")(?:e?s)?)(?![\\p{L}\\p{N}])";
var NAMES = new RegExp(NAME2, "giu");
var LAST2 = new RegExp(NAME2 + "$", "iu");
var hold = (text2) => text2.replaceAll(" ", " ").replace(NAMES, (all, before, name) => before + name.replaceAll(" ", " "));
var endsWith = (text2) => text2.match(LAST2)?.[2] || "";

// js/art/letters.js
var FACE = '"Siphons Deep"';
var LINE = 1.34;
var RISE2 = 0.436;
var SIZE3 = { width: 1200, height: 675 };
var ROOM2 = { width: 1040, height: 500, middle: 312 };
var LETTERS = { most: 230, least: 34 };
var loaded2 = () => document.fonts.load("40px " + FACE, "kraken");
var spell = (field) => field.classList.toggle("spelled");
function broken(pen, text2, size) {
  pen.font = size + "px " + FACE;
  return hold(text2).split("\n").flatMap((part2) => part2.split(" ").reduce((lines, word2) => {
    const longer2 = lines.at(-1) ? lines.at(-1) + " " + word2 : word2;
    if (lines.at(-1) && pen.measureText(longer2).width > ROOM2.width) lines.push(word2);
    else lines[lines.length - 1] = longer2;
    return lines;
  }, [""]));
}
async function pictureOf(text2, { site }) {
  await Promise.all([loaded2(), document.fonts.ready]);
  const canvas = Object.assign(document.createElement("canvas"), SIZE3), pen = canvas.getContext("2d"), { width, height } = SIZE3;
  paintWater(pen, { ...SIZE3, from: FLOOR - 1, to: FLOOR });
  const light = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, TRENCH.glow + "8c");
  light.addColorStop(1, TRENCH.glow + "00");
  pen.save();
  pen.translate(width / 2, ROOM2.middle);
  pen.scale(width * 0.56, height * 0.74);
  pen.fillStyle = light;
  pen.fillRect(-1, -1, 2, 2);
  pen.restore();
  let size = LETTERS.most, lines = broken(pen, text2, size);
  while (size > LETTERS.least && (lines.length * size * LINE > ROOM2.height || lines.some((line) => pen.measureText(line).width > ROOM2.width))) lines = broken(pen, text2, size -= 2);
  pen.fillStyle = TRENCH.ink;
  pen.textAlign = "center";
  lines.forEach((line, i) => pen.fillText(line, width / 2, ROOM2.middle + ((i - (lines.length - 1) / 2) * LINE + RISE2 - 0.1) * size));
  drawLogo(pen, { x: 44, y: height - 78, high: 46, ink: TRENCH.ink, lamp: TRENCH.lamp });
  pen.font = "700 24px Figtree";
  pen.textAlign = "right";
  pen.fillStyle = TRENCH.soft;
  pen.fillText(site, width - 44, height - 44);
  return blobOf(canvas);
}

// js/model/chances.js
var partNew = (water2, log) => water2.size ? log.missing.reduce((sum, kind) => sum + water2.of(kind), 0) / water2.size : 0;

// js/ui/wall.js
var SWIMS = 640;
var LATE4 = 260;
var COMES2 = 34;
var WORDS2 = 90;
var LINES = 62;
var FINGERS = matchMedia("(pointer: coarse)");
function createWall(box2, { named: named2, least, ...sizes }) {
  const room2 = el("i", { class: "room", "aria-hidden": "true" });
  let nodes = [];
  box2.append(room2);
  function hang() {
    const { offsetWidth: width, offsetHeight: height } = room2, count = nodes.length;
    if (!width) return false;
    if (count) {
      const large = inRows({ count, width, height, under: named2.under, ...sizes, least: named2.from });
      const roomy = large.places[0].size >= named2.from && large.height <= height + 1, { places, height: high } = roomy ? large : inRows({ count, width, height, ...sizes, least: FINGERS.matches ? least.press : least.point });
      box2.classList.toggle("named", roomy);
      box2.style.height = Math.max(high, height) + "px";
      nodes.forEach((node, i) => {
        const { x, y, size } = places[i], { style } = node, middle = x + size / 2;
        style.setProperty("--x", x.toFixed(1) + "px");
        style.setProperty("--y", y.toFixed(1) + "px");
        style.setProperty("--size", size.toFixed(1) + "px");
        node.dataset.side = middle < WORDS2 ? "left" : middle > width - WORDS2 ? "right" : "";
      });
    }
    return true;
  }
  new ResizeObserver(hang).observe(room2);
  function turn2({ target }) {
    const node = target.closest("[data-side]");
    if (node) node.dataset.words = node.getBoundingClientRect().bottom + LINES > floor() ? "above" : "below";
  }
  box2.addEventListener("pointerover", turn2);
  box2.addEventListener("focusin", turn2);
  const middleOf = (node) => {
    const { left, top, width } = node.getBoundingClientRect();
    return { x: left + width / 2, y: top + width / 2, wide: width };
  };
  return {
    /** These, in this order. */
    show(next) {
      if (next.length === nodes.length && next.every((node, i) => node === nodes[i])) return;
      const moves = !calm.matches && room2.offsetWidth > 0, before = moves ? new Map(nodes.map((node) => [node, middleOf(node)])) : null, stays = new Set(next);
      for (const node of nodes) if (!stays.has(node)) node.remove();
      arrange(room2, next);
      nodes = next;
      if (!hang() || !moves) return;
      const after = nodes.map(middleOf);
      nodes.forEach((node, i) => {
        const from = before.get(node), to = after[i];
        node.animate(
          from ? [{ translate: `${from.x - to.x}px ${from.y - to.y}px`, scale: from.wide / to.wide }, { translate: "0 0", scale: 1 }] : [{ translate: `0 ${COMES2}px`, scale: 0.8, opacity: 0 }, { translate: "0 0", scale: 1, opacity: 1 }],
          { duration: SWIMS, delay: LATE4 * i / nodes.length, easing: "cubic-bezier(.2, .8, .25, 1)", fill: "backwards" }
        );
      });
    }
  };
}

// js/views/sea.js
var WALL2 = { gap: 6, least: { point: 36, press: 46 }, most: 270, grows: 1.6, named: { from: 104, under: 46 } };
var rarest = SPECIES.at(-1);
function createOne(source, onPick) {
  const { image, show: show2 } = lazy(source), again = el("i", { class: "again", "aria-hidden": "true" }), name = el("b"), more = el("small");
  const node = el("button", { class: "one", style: `--late:${-(Math.random() * 7).toFixed(2)}s`, onclick: onPick }, el("span", { class: "one-art" }, image, again), el("span", { class: "one-say" }, name, more));
  return { node, show: show2, say(first, second, times = 1) {
    name.textContent = first;
    more.textContent = second;
    again.textContent = times > 1 ? times : "";
  } };
}
function createSea(page, { row, onPick, go }) {
  const title = el("h2", { tabindex: -1 }), note = el("p", { class: "soft" }), picks = el("div", { class: "picks", role: "group", "aria-label": "Who hangs here", hidden: true }), box2 = el("div", { class: "wall" });
  const seek = el("input", { type: "search", class: "seek", placeholder: "Find one", "aria-label": "Find one of them by name", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search", maxlength: 40 });
  const own = el("a", { class: "btn", href: "#collection", hidden: true }, "Your collection");
  page.append(el("div", { class: "wall-say" }, title, note), el("div", { class: "wall-acts" }, seek, picks, own), box2);
  const kinds = SPECIES.map(({ i }) => ({ ...createOne(() => face(i), () => onPick(i)), stands: 0 }));
  const wall = createWall(box2, WALL2);
  let state = { logged: false, log: null, water: null }, view = "all", spotted = -1;
  const VIEWS = {
    all: { label: () => "All " + KINDS, who: () => kinds },
    missing: { label: () => "Missing " + state.log.missing.length, who: () => state.log.missing.map((kind) => kinds[kind]) }
  };
  const chance2 = (kind) => {
    const there = state.water.of(kind);
    return there ? "One dive in " + num(Math.max(Math.round(state.water.size / there), 1)) : "All " + num(SPECIES[kind].count) + " are held";
  };
  function heading() {
    const { logged, log, water: water2 } = state;
    if (seek.value.trim()) {
      const found2 = named(seek.value), one = spotted >= 0 && SPECIES[spotted];
      return one ? [one.name, num(one.count) + " of them, " + (one.depth ? num(one.depth) + " m down" : "on the surface")] : found2.length ? [found2.length + " of them", "Keep typing, or press the one you mean."] : ["Nobody", "Not one of the " + KINDS + " is called that."];
    }
    if (!logged) return ["All " + KINDS, "The deeper they live, the fewer there are. Of the last ones there are only " + rarest.count + " each."];
    if (!log.missing.length) return ["All " + KINDS, "You have every single one of them."];
    const fresh = Math.round(100 * partNew(water2, log));
    return view === "missing" ? [log.missing.length + " to go", fresh + " of 100 dives bring up somebody you do not have yet."] : [log.size + " of " + KINDS, "Lit ones are yours. The rest is still down there."];
  }
  function describe2() {
    const { logged, log } = state;
    for (const { i, name, count } of SPECIES) {
      const cell = kinds[i], times = cell.stands ? log.countOf(i) : 0;
      cell.node.classList.toggle("caught", times > 0);
      if (!times) cell.say(name, logged ? chance2(i) : num(count) + " of them");
      else cell.say(name, times > 1 ? "You have " + times : "Yours", times);
    }
  }
  function hang() {
    const { logged, log } = state, sought = seek.value.trim();
    if (!logged) view = "all";
    page.classList.toggle("shapes", logged && view === "all" && !sought);
    describe2();
    const [first, second] = heading();
    title.textContent = first;
    note.textContent = second;
    own.hidden = picks.hidden = !logged || !log.size;
    if (logged) refresh(picks, Object.entries(VIEWS).map(([name, { label }]) => el("button", { "aria-pressed": String(name === view && !sought), onclick: () => choose(name) }, label())));
    wall.show((sought ? named(sought).map((kind) => kinds[kind]) : VIEWS[view].who()).map(({ node }) => node));
  }
  function choose(name) {
    view = name;
    seek.value = "";
    spotted = -1;
    spell(seek);
    hang();
    scrollTo({ top: 0, behavior: "smooth" });
  }
  function glow(kind) {
    const { node } = kinds[kind];
    node.classList.remove("new");
    void node.offsetWidth;
    node.classList.add("new");
  }
  seek.addEventListener("input", () => {
    spell(seek);
    const found2 = named(seek.value), exact = called(seek.value), meant = exact >= 0 ? exact : found2.length === 1 ? found2[0] : -1;
    const fresh = meant >= 0 && meant !== spotted;
    spotted = meant;
    hang();
    if (fresh) glow(meant);
  });
  seek.addEventListener("keydown", ({ key }) => {
    const kind = spotted >= 0 ? spotted : named(seek.value)[0];
    if (key === "Enter" && kind >= 0) onPick(kind);
  });
  return {
    /** All of them in full color. That takes nothing from Ink, so whoever is new here need not wait for it. */
    begin: hang,
    draw(next) {
      state = next;
      for (const { i } of SPECIES) {
        const cell = kinds[i], stands = state.log.standIn.get(i) || 0;
        if (stands !== cell.stands) {
          cell.stands = stands;
          cell.show(stands ? () => cutout(row(stands)) : () => face(i));
        }
      }
      hang();
    },
    /** Shows where one hangs and lets it glow for a moment. */
    point(kind) {
      seek.value = "";
      spotted = -1;
      view = "all";
      go("species");
      hang();
      kinds[kind].node.scrollIntoView({ block: "center", behavior: "smooth" });
      glow(kind);
    }
  };
}

// js/views/still.js
var kindOf = (name) => SPECIES.find((species) => species.name === name).i;
var SPLIT = [
  ["HKT for everybody who holds", 1.04, "For every coin and every creature alike."],
  ["HKT into the pots", 0.78, "Most of it for whoever has caught enough different species."],
  ["Into the pool", 0.52, "It can never be taken out, so the pool only gets deeper."],
  ["Hookit", 0.3, "They wrote the contracts that do all of this. Most of it buys and burns HKT."],
  ["Siphons bought and burned", 0.26, "They are gone for good."],
  ["Siphons for HKT holders", 0.1, "Handed out by Hookit."],
  ["Whoever made this", 0, "No fee, no coins set aside. The 5% that marketplaces pay go to the holders, too."]
];
function drawStill({ steps, split }) {
  for (const box2 of steps) box2.append(...box2.dataset.kinds.split(",").map((name) => lazy(() => face(kindOf(name))).image));
  fill(split, SPLIT.map(([name, share3, more]) => el(
    "li",
    { class: share3 ? "" : "none" },
    el("b", {}, name),
    el("span", { class: "share" }, share3.toFixed(2) + "%"),
    el("span", { class: "track" }, el("i", { style: `width:${100 * share3 / SPLIT[0][1]}%` })),
    el("small", { class: "soft" }, more)
  )));
}

// js/views/write.js
var LINES2 = [
  "I asked for a clownfish and got a leviathan",
  "My other car is a hammerhead",
  "Never trust a mimic octopus",
  "gm from the trench, said the kraken",
  "An octo, two crabs and a great white walk into a bar",
  "Live like a sea otter, bite like a fangtooth",
  "The angler left the light on for me",
  "Two penguins, one blobfish, no plan",
  "Somebody woke the megalodon"
];
var SIZES3 = { least: 17, most: 0.38 };
function createWrite({ paper, text: text2, make, other, font }, { show: show2, water: water2, toast: toast2 }) {
  const copy = el("span", { class: "written-copy", "aria-hidden": "true" }), box2 = text2.parentElement;
  box2.append(copy);
  let line = 0;
  function fit2() {
    const room2 = { width: box2.clientWidth, height: paper.clientHeight * 0.9 };
    if (!room2.width) return;
    let low = SIZES3.least, high = Math.max(room2.height * SIZES3.most, low);
    const fits = (size) => {
      box2.style.fontSize = size + "px";
      return copy.offsetHeight <= room2.height && copy.scrollWidth <= room2.width;
    };
    if (!fits(high)) while (high - low > 1) {
      const size = (low + high) / 2;
      if (fits(size)) low = size;
      else high = size;
    }
    else low = high;
    box2.style.fontSize = Math.floor(low) + "px";
  }
  function put(words2) {
    text2.value = hold(words2);
    copy.textContent = text2.value + "​";
    fit2();
  }
  text2.addEventListener("input", () => {
    const at = text2.selectionStart, words2 = hold(text2.value);
    if (words2 !== text2.value) {
      text2.value = words2;
      text2.setSelectionRange(at, at);
    }
    copy.textContent = words2 + "​";
    spell(text2);
    fit2();
    const name = endsWith(words2.slice(0, at));
    if (!name || /^[\p{L}\p{N}]/u.test(words2.slice(at))) return;
    const where = document.createRange();
    where.setStart(copy.firstChild, at - name.length);
    where.setEnd(copy.firstChild, at);
    const { left, top, width, height } = where.getBoundingClientRect();
    water2.ripple([left + width / 2, top + height / 2]);
  });
  other.addEventListener("click", () => {
    line = (line + 1) % LINES2.length;
    put(LINES2[line]);
    const { left, top, width, height } = paper.getBoundingClientRect();
    water2.ripple([left + width / 2, top + height / 2]);
  });
  make.addEventListener("click", () => {
    const words2 = text2.value.trim() || LINES2[line];
    show2({ heading: "Share it", name: "siphons-says.png", alt: "A picture that says: " + words2, words: "Type the name of a sea creature and it comes up.", part: "#write", size: SIZE3, make: () => pictureOf(words2, { site: SITE }) });
  });
  if (FRAMED) font.addEventListener("click", (event) => {
    event.preventDefault();
    toast2("This is a preview. On the real page you can download it.");
  });
  put(LINES2[line]);
  new ResizeObserver(fit2).observe(paper);
  return {
    /** Somebody opens the page, so the font is needed now. */
    enter() {
      loaded2().then(fit2);
    }
  };
}

// js/main.js
var LOOK_FOR_COIN = 5e3;
var LONG_BEFORE = 6e4;
var NEAR2 = 6e5;
var TRY_AGAIN = 4e3;
var AT_HOME = calm.matches ? 0.6 : 0.9;
$("#late").remove();
var addresses = (found2) => showAddresses({ first: $("#ca"), both: $("#ca-both") }, found2, { toast });
if (COIN) {
  document.documentElement.classList.add("live");
  addresses({ coin: COIN.token, creatures: COIN.creatures });
  sayFirst($("#when"), $("#try"), firstSteps());
}
createStrip();
createTall();
createShy();
addEventListener("touchstart", () => {
}, { passive: true });
var water = createWater($("#water"));
var lamp = createLamp();
var table2 = null;
var card = null;
var home = createHome($("#deep"), $("#tide"), { lamp, guest: god, onPick: (kind) => card?.openKind(kind) });
var show = createShow($("#share"), { toast });
var sea = createSea($("#species"), { row: (number) => table2.row(number), onPick: (kind) => card?.openKind(kind), go: (name) => pages.go(name) });
var write2 = createWrite({ paper: $("#paper"), text: $("#words"), make: $("#write-picture"), other: $("#write-other"), font: $("#write-font") }, { show, water, toast });
showAnswers($(".faq"));
var pages = createPages($$(".page"), $$("#ways a"), { at: (name) => walletIn(name) ? "collection" : name });
pages.turned.on(({ page, from }) => {
  if (from) water.ripple(from);
  lamp.set(page === "home" ? { dark: AT_HOME, way: home.way } : { dark: 0 });
  if (page === "write") write2.enter();
});
pages.start();
drawStill({ steps: $$("[data-kinds]"), split: $("#split-list") });
createGiants();
var ink = createInk({ maker: MAKER, symbol: SYMBOL, known: COIN });
var connect = createConnect({ ...ink, ask: createAsk($("#ask")), toast });
if (ink.wallet.kept) document.documentElement.classList.add("known");
else sea.begin();
async function find() {
  for (; ; ) {
    try {
      return await ink.find();
    } catch {
      toast("Ink is not answering right now. Trying again.", { open: true });
    }
    await new Promise((done) => setTimeout(done, TRY_AGAIN));
  }
}
var found = await find();
var live = !!found;
table2 = createTable(live ? found.siphons.looks.seed : EXAMPLES);
var room = live ? await openLive({ ink, ...found, table: table2, sea, show, toast, connect, letGo, pick: (number) => card.openNumber(number) }) : openBefore({ ink, table: table2, connect });
var { world, deeds: deeds2, share: share2 } = room;
document.documentElement.classList.toggle("live", live);
card = createCard($("#card"), { table: table2, toast, ...room });
if (!COIN) addresses(found && { coin: found.coin.token, creatures: found.siphons.address });
createOrigin($("#origin-list"), $("#origin-note"), { siphons: found?.siphons, world, table: table2, toast });
var explorer = createExplorer({ species: $("#find-species"), trait: $("#find-trait"), number: $("#find-number"), deal: $("#deal"), found: $("#found"), hand: $("#hand") }, { table: table2, onPick: card.openNumber });
var collection = createCollection($("#collection"), { pages, world, table: table2, onOwn: card.openKind, onPick: card.openNumber, share: share2, none: room.none, yours: room.yours, deeds: deeds2, toast });
function letGo(want) {
  pages.go("collection");
  collection.letGo(want);
}
var convert = createConvert($("#convert-ways"), { ways: room.ways });
var views = [
  sea,
  card,
  explorer,
  collection,
  convert,
  createFront($("#when"), $("#try"), { live, start: room.start }),
  createDoor($("#door"), { connect, go: pages.go, collect: room.collect }),
  createYours($("#yours"), room.yours),
  createPots($("#pot-list"), $("#pot-note"), room.underPots),
  ...room.views
];
function draw(state) {
  for (const view of views) view.draw(state);
}
world.changed.on(draw);
draw(world.look());
if (live) follow(card.openNumber);
if (MAKER && !live) {
  const near2 = () => !OPENS || new Date(OPENS) - Date.now() < NEAR2;
  createBeat(async () => {
    if (await ink.find().catch(() => null)) location.reload();
  }, () => near2() ? LOOK_FOR_COIN : LONG_BEFORE).now();
  if (OPENS) createReady($("#ready"), { ...ink, connect });
}
document.documentElement.classList.add("ready");
