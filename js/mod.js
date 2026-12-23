let modInfo = {
	name: "The Chicken Tree",
	author: "nobody",
	pointsName: "Basic Eggs",
	modFiles: ["layers.js", "tree.js"],

	discordName: "",
	discordLink: "",
	initialStartPoints: new Decimal (0), // Used for hard resets and new players
	offlineLimit: 1,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "0.1",
	name: "Port from Roblox",
}

let changelog = `<h1>Changelog:</h1><br>
	<h3>v0.0</h3><br>
		- Added things.<br>
		- Added stuff.`

let winText = `Congratulations! You have reached the end and beaten this game, but for now...`

// If you add new functions anywhere inside of a layer, and those functions have an effect when called, add them here.
// (The ones here are examples, all official functions are already taken care of)
var doNotCallTheseFunctionsEveryTick = ["blowUpEverything"]

// ---- chicken helpers ----
const HIVE_SIZE = 10
function getEggMult() {
	let m = new Decimal(1)
	if (typeof hasUpgrade == "function" && hasUpgrade("u", 11)) {
		let l = player.points.gt(1) ? player.points.log2() : new Decimal(0)
		m = m.times(Decimal.max(1, l.sqrt()))
	}
	return m
}
function getEggRate() {
	let n = new Decimal(player.chickens || 1)
	// each chicken lays 1 egg per 15-20s (avg 17.5s); x1.25 per extra chicken
	return n.div(17.5).times(Decimal.pow(1.25, n.sub(1))).times(getEggMult())
}
function getStartPoints(){
    return new Decimal(modInfo.initialStartPoints)
}

// Determines if it should show points/sec
function canGenPoints(){
	return true
}

// Calculate points/sec!
function getPointGen() {
	return getEggRate()
}

// You can add non-layer related variables that should to into "player" and be saved here, along with default values
function addedPlayerData() { return {
	chickens: 1,
}}

// Display extra things at the top of the page
var displayThings = [
]

// Determines when the game "ends"
function isEndgame() {
	return player.points.gte(new Decimal("e280000000"))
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