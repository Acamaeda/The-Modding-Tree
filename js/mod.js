let modInfo = {
	name: "The Long Tree",
	author: "Liminal (as TL2)",
	pointsName: "Planck Lengths",
	modFiles: ["achievements.js", "S.js", "anp.js", "grv.js", "tree.js"],

	discordName: "",
	discordLink: "",
	initialStartPoints: new Decimal (0), // Used for hard resets and new players
	offlineLimit: 1,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "2.0",
	name: "Quantum Mechanics?!",
}

let changelog = `<h1>Changelog:</h1>
	<div style="width: 100%"><h2>a.bc</h2></div>
	<div style="width: 100%">- a is the Major versions,</div>
	<div style="width: 100%">- b is the Minor versions,</div>
	<div style="width: 100%">- c is the bugfixes (displayed in a letter)</div>
	<br>
	<div style="width: 100%"><h3>v0.0 - Release</h3></div>
	<div style="width: 100%">- <i>The game has released!</i></div>
	<br>
	<div style="width: 100%"><h3>v0.1 - Expansion</h3></div>
	<div style="width: 100%">- Added some more upgrades to String.</div>
	<div style="width: 100%">- Bumped endgame to 1500 Planck Lengths.</div>
	<br>
		<div style="width: 100%"><h3>v0.2 - More expansion</h3></div>
			<div style="width: 100%">- Added even more upgrades to String.</div>
			<div style="width: 100%">- Added a buyable.</div>
			<div style="width: 100%">- Endgame: 25000 Planck Lengths.</div>
		<br>
		<div style="width: 100%"><h3>v0.2a - There's not even a number?? Really??</h3></div>
		<div style="width: 100%">- Fixed a bug where String gain can be NaN.</div>
		<br>
		<div style="width: 100%"><h3>v1.0 - Antiparticles</h3></div>
		<div style="width: 100%">- Added Antiparticles.</div>
		<div style="width: 100%">- Endgame: 1 million Planck Lengths, and 25 total Antiparticles.</div>
		<br>
		<div style="width: 100%"><h3>v1.1 - How much upgrades do you need?!</h3></div>
		<div style="width: 100%">- Added lots of upgrades, challenges and a buyable.</div>
		<div style="width: 100%">- Endgame: 1e15 Planck Lengths and 7500 total Antiparticles.</div>
<br>
<div style="width: 100%"><h3>v2.0 - Quantum Mechanics?!</h3></div>
<div style="width: 100%">- Added Gravitrons and a milestone.</div>
<div style="width: 100%">- Endgame: 2 total Gravitrons.</div>
<br>
<div style="width: 100%"><h3>v2.1 - What?</h3></div>
<div style="width: 100%">- Added more Graviton milestones.</div>
<div style="width: 100%">- Endgame: 25 Gravitrons.</div>
	`
// comment here (from 1.0)
// comment here (from 2.0)

let winText = `Congrats! This is a short game so for now:`

// If you add new functions anywhere inside of a layer, and those functions have an effect when called, add them here.
// (The ones here are examples, all official functions are already taken care of)
var doNotCallTheseFunctionsEveryTick = ["blowUpEverything"]

function getStartPoints(){
    return new Decimal(modInfo.initialStartPoints)
}

// Determines if it should show points/sec
function canGenPoints(){
	return true
}

// Calculate points/sec!
function getPointGen() {
	if(!canGenPoints())
		return new Decimal(0)

	let gain = new Decimal(1)
	// Strings
	if (hasUpgrade("anp", 12)) gain = gain.add(2)
	if (hasUpgrade("S", 11)) gain = gain.times(hasMilestone("grv", 2) ? 10 : 2)
	if (hasUpgrade("S", 12)) gain = gain.times(hasMilestone("grv", 2) ? 1.5 * 5 : 1.5)
	if (hasUpgrade("S", 13)) gain = gain.times(3)
	if (hasUpgrade("S", 15)) gain = gain.times(upgradeEffect("S", 15))
	if (hasUpgrade("S", 21)) gain = gain.times(2)
	if (hasUpgrade("S", 22)) gain = gain.times(6.9)
	if (hasUpgrade("S", 25)) gain = gain.times(2)
	if (hasUpgrade("S", 32)) gain = gain.times(upgradeEffect("S", 32))
	gain = gain.times(buyableEffect("S", 11))
	// Antiparticles
	gain = gain.times(clickableEffect("anp", 21))
	if (hasMilestone("anp", 0)) gain = gain.times(3)
	if (hasUpgrade("anp", 11)) gain = gain.times(2)
	if (hasUpgrade("anp", 14)) gain = gain.times(4.5)
	// Gravitrons
	if (hasMilestone("grv", 0)) gain = gain.times(4)
	if (hasMilestone("grv", 3)) gain = Decimal.pow(gain, 1.001)
	// String Challenges
	if (inChallenge("S", 11)) gain = gain.sqrt()
	// Achievements
	if (hasAchievement("ach", 14)) gain = gain.times(1.225)
	return gain
}

// You can add non-layer related variables that should to into "player" and be saved here, along with default values
function addedPlayerData() { return {
}}

// Display extra things at the top of the page
var displayThings = [
]

// Determines when the game "ends"
function isEndgame() {
	return player.grv.total.gte(25)
}



// Less important things beyond this point!

// Style for the background, can be a function
var backgroundStyle = {

}

// You can change this if you have things that can be messed up by long tick lengths
function maxTickLength() {
	return(3600) // Default is 1 hour which is just arbitrarily large
}

// Use this if you need to undo inflation from an older version. If the version is older than the version that fixed the issue,
// you can cap their current resources with this.
function fixOldSave(oldVersion){
}
