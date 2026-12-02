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
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            let keep = []

            if (hasMilestone('t', 2) && resettingLayer == 't') keep.push("upgrades")

            layerDataReset("m", keep)

            if (hasMilestone('t', 0) && !hasMilestone('t', 2) && resettingLayer == 't') player[this.layer].upgrades.push(32)
            
        }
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
            effect() {
                if (player['t'].unlocked) return new Decimal(2)
                return new Decimal(1)
            },
            effectDisplay() { 
                if (player['t'].unlocked) return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"nd"
                return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"st"
            },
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
                return hasUpgrade('m',31) || hasMilestone('t', 0)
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
                return hasUpgrade('m',32) && hasUpgrade('m',31)
            },
        },
    },
})

addLayer("t", {
    name: "trees", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "T", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    branches: ['m'],
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
        pinecones: new Decimal(0)
    }},
    color: "#13911e",
    requires: new Decimal("1e9"), // Can be a function that takes requirement increases into account
    resource: "trees", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    base: 10,
    exponent: 1.2, // Prestige currency exponent
    effect() {
        return player[this.layer].points.pow(2)
    },
    effectDescription() {
        return "which are generating " + format(tmp.t.effect) + " pinecones per second"
    },
    update(diff) {
		if (player[this.layer].points.gte(new Decimal(1))) player[this.layer].pinecones = player[this.layer].pinecones.add(tmp.t.effect.times(diff));
	},
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    shouldNotify() {
        return canBuyBuyable('t',11) || canBuyBuyable('t',12)
    },
    tabFormat: ["main-display",
			"prestige-button",
			"blank",
			["display-text",
				function() {return 'You have ' + format(player.t.pinecones) + ' pinecones'},
					{}],
			"blank",
			["display-text",
				function() {return 'Your best Trees are ' + formatWhole(player.t.best) + '<br>You have made a total of '+formatWhole(player.t.total)+" Trees."},
					{}],
			"blank",
			"milestones", "blank", "blank", "buyables"],
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "t", description: "T: Reset for trees", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
    milestones: {
        0: {
            requirementDescription: "2 Trees",
            done() {
                return player.t.best.gte(2)
            },
            effectDescription: "Keep 'Plan your shopping list' on Tree resets.",
        },
        1: {
            requirementDescription: "4 Trees",
            done() {
                return player.t.best.gte(4)
            },
            effectDescription: "Unlock the second sapling plot.",

        },
        2: {
            requirementDescription: "6 Trees",
            done() {
                return player.t.best.gte(6)
            },
            effectDescription: "Keep all Christmas magic upgrades on Tree resets.",
        },
        3: {
            requirementDescription: "8 Trees",
            done() {
                return player.t.best.gte(8)
            },
            effectDescription: "You can buy max Trees.",
        },
    },
    buyables: {
        11: {
            title: "Plant new trees in your backyard",
            cost(x) { return new Decimal(9).pow(x) },
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nPlant some pinecones willy-nilly to try and grow some more. Boost Christmas cheer by 1.8x.\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                return new Decimal(1.7).pow(x)
            },
            canAfford() { return player[this.layer].pinecones.gte(this.cost()) },
            buy() {
                player[this.layer].pinecones = player[this.layer].pinecones.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
        },
        12: {
            title: "Start seeding in an abandoned field",
            cost(x) { return new Decimal(7).pow(x) },
            unlocked() { return hasMilestone('t',1)},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nSurely nobody will mind. Best keep this to yourself though. Boosts Christmas cheer by 1.6x\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                return new Decimal(1.5).pow(x)
            },
            canAfford() { return player[this.layer].pinecones.gte(this.cost()) },
            buy() {
                player[this.layer].pinecones = player[this.layer].pinecones.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
        }
    }
})

addLayer("s", {
    name: "snowflakes", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "S", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "#ffffff",
    branches: ['m'],
    requires: new Decimal("2e20"), // Can be a function that takes requirement increases into account
    resource: "snowflakes", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.3, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "s", description: "S: Reset for snowflakes", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
})