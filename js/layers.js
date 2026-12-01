addLayer("m", {
    name: "magic", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "M", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#cfc319",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "Christmas magic", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    update(diff) {
		if (hasUpgrade('m',32)) player[this.layer].points = player[this.layer].points.add(upgradeEffect('m',32).times(diff));
	},
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('m',21)) mult = mult.times(upgradeEffect('m',21))
        if (hasUpgrade('m',23)) mult = mult.times(upgradeEffect('m',23))
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "m", description: "M: Reset for Christmas magic", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
    upgrades: {
        11: {
            title: "Check the calendar.",
            description: "Generate 1 Christmas cheer per layer unlocked.",
            cost: new Decimal(1),
        },
        12: {
            title: "Realize what month it is.",
            description: "Double Christmas cheer production.",
            cost: new Decimal(2),
            unlocked() {
                return hasUpgrade('m',11)
            },
        },
        13: {
            title: "Make some hot cocoa.",
            description: "Christmas magic boosts Christmas cheer.",
            cost: new Decimal(3),
            effect() {
                return player[this.layer].points.add(1).pow(0.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasUpgrade('m',12)
            },
        },
        21: {
            title: "Dig out your Christmas wreath.",
            description: "Boost Christmas magic gain 1.25x for each magic upgrade.",
            cost: new Decimal(14),
            effect() {
                ups = player[this.layer].upgrades.length
                base = new Decimal(1.25)
                ups = base.pow(ups)
                return ups
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasUpgrade('m',13)
            },
        },
        22: {
            title: "Message a loved one.",
            description: "Christmas cheer boosts itself.",
            cost: new Decimal(50),
            effect() {
                eff = player.points.add(1).pow(0.2)
                if (hasUpgrade('m',31)) eff = eff.pow(2)
                return eff
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasUpgrade('m',21)
            },
        },
        23: {
            title: "Stand at the window and look outside.",
            description: "Christmas cheer boosts Christmas magic gain.",
            cost: new Decimal(166),
            effect() {
                return player.points.add(1).pow(0.1)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasUpgrade('m',22)
            },
        },
        31: {
            title: "Play some Christmas music.",
            description: "Square the effect of Message a loved one.",
            cost: new Decimal(567),
            unlocked() {
                return hasUpgrade('m',23)
            },
        },
        32: {
            title: "Plan your shopping list.",
            description: "Produce some Christmas magic based on Christmas cheer.",
            cost: new Decimal(5678),
            effect() {
                return player.points.add(1).log(10).pow(2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"/sec" },
            unlocked() {
                return hasUpgrade('m',31)
            },
        },
        33: {
            title: "Prepare the tree topper.",
            description: "Christmas cheer boosts itself again at a reduced rate.",
            cost: new Decimal(49999),
            effect() {
                return player.points.add(1).pow(0.1)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasUpgrade('m',32)
            },
        },
    },
})

