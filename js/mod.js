let modInfo = {
	name: "The Christmas Tree",
	author: "theothertallguy",
	pointsName: "Christmas cheer",
	modFiles: ["layers.js", "tree.js"],

	discordName: "",
	discordLink: "",
	initialStartPoints: new Decimal (10), // Used for hard resets and new players
	offlineLimit: 0,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "0.6",
	name: "December 6th: Legacy Essences",
}

let changelog = `<h1>Changelog:</h1><br>
	<h3>v0.6</h3><br>
		- Added legacy essences.<br>
		- Added Essence Upgrades. <br>
		- Added the fifth Fireplace.<br>
	<h3>v0.5.1</h3><br>
		- Fixed broken snowflake upgrade.<br>
	<h3>v0.5</h3><br>
		- Added cash.<br>
		- Added Side Hustles<br>
		- Added the fourth Fireplace.<br>
		- Affordable fireplaces now notify you.<br>
	<h3>v0.4.1</h3><br>
		- Fixed outer snowflake upgrade unlock requirement.<br>
		- Added Yule Log warning.<br>
		- Fixed several effect text errors.<br>
	<h3>v0.4</h3><br>
		- Added yule logs.<br>
		- Added Fireplaces and Hearth Flames.<br>
		- Snowflakes no longer give a bonus when you have zero of them.<br>
		- Added lore to each layer.<br>
		- Added snowstorms to snowflakes.<br>
	<h3>v0.3</h3><br>
		- Added snowflakes.<br>
	<h3>v0.2.1</h3><br>
		- Fixed Buy max trees not working.<br>
	<h3>v0.2</h3><br>
		- Added trees.<br>
		- Added date tracker on 'Check the calendar.'.<br>
	<h3>v0.1.1</h3><br>
		- Fixed typo.<br>
		- Fixed 'Stand at the window and look outside.' having no effect.<br>
	<h3>v0.1</h3><br>
		- Added Christmas cheer.<br>
		- Added Christmas magic.`

let winText = `Congratulations! You have reached the goal for Day 5. Come back tommorow for Day 6!`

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

	let gain = new Decimal(0)
	if (hasUpgrade('m',11)) gain = upgradeEffect('m',11)
	if (hasUpgrade('m',12)) gain = gain.times(2)
	if (hasUpgrade('m',13)) gain = gain.times(upgradeEffect('m',13))
	if (hasUpgrade('m',14)) gain = gain.times(upgradeEffect('m',14))
	if (hasUpgrade('m',24)) gain = gain.times(upgradeEffect('m',24))
	if (hasUpgrade('m',22)) gain = gain.times(upgradeEffect('m',22))
	if (hasUpgrade('m',33)) gain = gain.times(upgradeEffect('m',33))
	if (hasChallenge('c',21) ) gain = gain.times(upgradeEffect('m',32).add(1))
	gain = gain.mul(buyableEffect('t',11))
	gain = gain.mul(buyableEffect('t',12))
	gain = gain.mul(tmp.s.effect)
	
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
	return player.points.gte(new Decimal("6e555"))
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
	player.keepGoing = false
	player.time = Date.now()
	player.offTime = undefined
    if (String(oldVersion) === "0.3") {
        const upgradeIdMap = {
            11: 22,
            12: 23,
            21: 31,
            23: 33,
            31: 42,
            32: 43,
        }

        player.s.upgrades = player.s.upgrades.map(
            id => upgradeIdMap[id] ?? id
        )
    }
}
