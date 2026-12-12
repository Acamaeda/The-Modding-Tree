addLayer("S", {
    name: "Strings", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "S", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#e6dcdc",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "Strings", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1)
        if (hasUpgrade("S", 14)) mult = mult.times(2.5)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        let expo = new Decimal(1)
        return expo
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "S", description: "S: Planck Lengths are pretty short. Let's combine them to make Strings!", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
    upgrades: {
        11: {
            title: "Double up!",
            description: "Double PL gain.",
            cost: new Decimal(1)
        },
        12: {
            title: "One and a half up...?",
            description: "Multiplies PL gain by 1.5",
            cost: new Decimal(2)
        },
        13: {
            title: "Piling up",
            description: "Now we're talking! Multiplies PL gain by 3."
            cost: new Decimal(5)
        },
        14: {
            title: "Stringification",
            description: "Everything must turn to strings... x2.5 Strings.",
            cost: new Decimal(10)
        }
    }
})
