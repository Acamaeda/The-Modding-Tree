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
    tabFormat: [
			["infobox","lore"],
            "blank", 
            "main-display",
			"prestige-button",
            "blank", 
            "upgrades"],
    passiveGeneration() { 
        if (inChallenge('c', 21)) return 0
        if (hasMilestone('s',1) && getBuyableAmount('y', 23).gte(1)) return 1   
        return hasMilestone('s',1) ? 0.1 : 0 
    },
    update(diff) {
		if (hasUpgrade('m',32)) player[this.layer].points = player[this.layer].points.add(upgradeEffect('m',32).times(diff));
	},
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('m',21)) mult = mult.times(upgradeEffect('m',21))
        if (hasUpgrade('m',23)) mult = mult.times(upgradeEffect('m',23))
        if (hasUpgrade('m',14)) mult = mult.times(upgradeEffect('m',14))
        if (hasUpgrade('s',43)) mult = mult.times(upgradeEffect('s',43))
        if (hasUpgrade('l',21)) mult = mult.times(upgradeEffect('l',21))
        
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        exp = new Decimal(1)
        if (hasUpgrade('m',34)) exp = exp.times(upgradeEffect('m', 34))
        if (hasUpgrade('s',44)) exp = exp.times(upgradeEffect('s', 44))
        return exp
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            let keep = []

            if (hasMilestone('t', 2) && resettingLayer == 't') keep.push("upgrades")
            if (hasMilestone('s', 0) && resettingLayer == 's') keep.push("upgrades")
            if (hasMilestone('y', 0)) keep.push("upgrades")

            layerDataReset("m", keep)

            if (hasMilestone('t', 0) && !hasMilestone('t', 2) && resettingLayer == 't') player[this.layer].upgrades.push(32)
        }
    },
    getResetGain() {
        bonus = upgradeEffect('l',21)
        if (inChallenge('c', 21) && hasUpgrade('l',21)) return tmp.l.effect
        if (inChallenge('c', 21)) return new Decimal(1)
        return getResetGain(this.layer, "normal")
    },
        row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "m", description: "M: Reset for Christmas magic", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
    infoboxes: {
        lore: {
            title: "The Christmas Season Begins",
            body() {
                return "There's something very special about this time of the year. It can be hard to capture the essence of that magic, especially when our world is so focused on numbers going up all the time. Perhaps you could find a way to combine the two...";
            },
        },
    },
        upgrades: {
        11: {
            title: "Check the calendar.",
            description: "Generate 1 Christmas cheer per layer unlocked.",
            effect() {
                if (player['l'].unlocked) return new Decimal(6)
                if (player['c'].unlocked) return new Decimal(5)
                if (player['y'].unlocked) return new Decimal(4)
                if (player['s'].unlocked) return new Decimal(3)
                if (player['t'].unlocked) return new Decimal(2)
                return new Decimal(1)
            },
            effectDisplay() { 
                if (player['l'].unlocked) return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"th"
                if (player['c'].unlocked) return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"th"
                if (player['y'].unlocked) return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"th"
                if (player['s'].unlocked) return "Dec " + format(upgradeEffect(this.layer, this.id),0)+"rd"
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
                if (inChallenge('c',21)) return new Decimal(0)
                prod = player.points.add(1).log(10).pow(2)
                if (getBuyableAmount('y', 21).gte(1)) prod = prod.pow(buyableEffect('y',21))
                return prod
            },
            effectDisplay() { 
                if (inChallenge('c',21)) return "DISABLED"
                return format(upgradeEffect(this.layer, this.id))+"/sec" 
            },
            unlocked() {
                return hasUpgrade('m',31) || (hasMilestone('t', 0) && !inChallenge('c',21))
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
        14: {
            title: "Admire your new tree.",
            description: "Your best trees boost Christmas cheer and Christmas magic gain.",
            cost: new Decimal(1e5),
            effect() {
                return player.t.best.add(1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id))+"x"
            },
            unlocked() {
                return getBuyableAmount('y', 21).gte(1)&& hasUpgrade('m',13)
            },
        },
        24: {
            title: "Shoo your cat out from the branches.",
            description: "Pinecones owned boost Christmas cheer at a reduced rate.",
            cost: new Decimal(1.1e10),
            effect() {
                return player.t.pinecones.add(1).log(2).add(1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id))+"x"
            },
            unlocked() {
                return getBuyableAmount('y', 21).gte(1)&& hasUpgrade('m',23)
            },
        },
        34: {
            title: "Inhale that fresh tree scent.",
            description: "Raise Christmas magic gain based on your unlocked sapling plots.",
            cost: new Decimal(1.2e25),
            effect() {
                base = new Decimal(0.02)
                count = new Decimal(0)
                if (player.t.unlocked) count = count.add(1)
                if (hasMilestone('t',1)) count = count.add(1)
                if (getBuyableAmount('y', 22).gte(1)) count = count.add(1)
                return base.times(count).add(1)
            },
            effectDisplay() {
                return "^" + format(upgradeEffect(this.layer, this.id))
            },
            unlocked() {
                return getBuyableAmount('y', 21).gte(1) && hasUpgrade('m',33)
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
        pinecones: new Decimal(0),
    }},
    color: "#13911e",
    requires() {
        let req = new Decimal("1e9")
        if (hasUpgrade('c',21)) req = req.div(upgradeEffect('c',21))
        return req.max(1)
    },
    resource: "trees", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    base: 10,
    exponent: 1.2, // Prestige currency exponent
    effect() {
        cones = player[this.layer].points
        if (getBuyableAmount('y', 22).gte(1)) cones = cones.pow(buyableEffect('y',22))
        cones = cones.pow(2)
        pineBonus = new Decimal(1)
        if (hasUpgrade('s',31)) pineBonus = pineBonus.times(upgradeEffect('s', 31))
        
        sparkBonus = player.y.sparks.add(1).log(2).pow(3)
        if(hasUpgrade('c',31)) sparkBonus = sparkBonus.pow(upgradeEffect('c',31))
        
        if (getBuyableAmount('y', 24).gte(1)) pineBonus = pineBonus.times(sparkBonus)
            cones = cones.times(pineBonus)
        return cones
    },
    effectDescription() {
        return "which are generating " + format(tmp.t.effect) + " pinecones per second"
    },
    update(diff) {
		if (player[this.layer].points.gte(new Decimal(1))) player[this.layer].pinecones = player[this.layer].pinecones.add(tmp.t.effect.times(diff));
	},
    automate() {
        if (!hasUpgrade('c', 11)) return
        for (let id of [11, 12, 13, 14]) {
            if (tmp.t.buyables[id].unlocked && tmp.t.buyables[id].canBuy)
                buyBuyable('t', id)
        }
    },
    autoPrestige() { return hasUpgrade('c',21) },
    resetsNothing() { return hasUpgrade('c',21) }, 
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            let keep = []

            if (hasMilestone('y', 1)) keep.push("milestones")

            layerDataReset("t", keep)
        }
    },
    shouldNotify() {
        return canBuyBuyable('t',11) || canBuyBuyable('t',12)
    },
	canBuyMax() { return hasMilestone('t',3) || hasUpgrade('c',21) },
    tabFormat: [["infobox","lore"],
            "main-display",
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
    infoboxes: {
        lore: {
            title: "Finding The Perfect Tree",
            body() {
                return "Your living room feels empty. You decide that you should start decorating for the holidays. You head to a Christmas tree farm, walk down the rows and rows of trees until you pick out the perfect one. You bring it home. Hey, it's full of pinecones! Perhaps you can do something with these. You look outside to your backyard...";
            },
        },
    },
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
                txt = txt + "\nPlant some pinecones willy-nilly to try and grow some more. Boost Christmas cheer by 1.7x.\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                base = new Decimal(1.7)
                if (hasUpgrade('s',41)) base = base.add(upgradeEffect('s',41))
                eff = base.pow(x)
                if (hasUpgrade('c',11)) eff = eff.times(upgradeEffect('c',11))
                if (hasUpgrade('l',22)) eff = eff.times(upgradeEffect('l',22))
                return eff
            },
            canAfford() { return !inChallenge('c', 11) && player[this.layer].pinecones.gte(this.cost()) },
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
                txt = txt + "\nSurely nobody will mind. Best keep this to yourself though. Boosts Christmas cheer by 1.5x\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                base = new Decimal(1.5)
                if (hasUpgrade('s',41)) base = base.add(upgradeEffect('s',41))
                eff = base.pow(x)
                if (hasUpgrade('c',11)) eff = eff.times(upgradeEffect('c',11))
                if (hasUpgrade('l',22)) eff = eff.times(upgradeEffect('l',22))
                return eff
            },
            canAfford() { return !inChallenge('c', 11) && player[this.layer].pinecones.gte(this.cost()) },
            buy() {
                player[this.layer].pinecones = player[this.layer].pinecones.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
        },
        13: {
            title: "Scatter cones in the woods.",
            cost(x) { return new Decimal(5).pow(x) },
            unlocked() { return getBuyableAmount('y', 22).gte(1)},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nThere's so much space out here. Perfect for growing more trees. Boosts Christmas cheer by 1.3x\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                base = new Decimal(1.3)
                if (hasUpgrade('s',41)) base = base.add(upgradeEffect('s',41))
                eff = base.pow(x)
                if (hasUpgrade('c',11)) eff = eff.times(upgradeEffect('c',11))
                if (hasUpgrade('l',22)) eff = eff.times(upgradeEffect('l',22))
                return eff
            },
            canAfford() { return !inChallenge('c', 11) && player[this.layer].pinecones.gte(this.cost()) },
            buy() {
                player[this.layer].pinecones = player[this.layer].pinecones.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
        },
        14: {
            title: "Start a Christmas tree farm of your own.",
            cost(x) { return new Decimal(3).pow(x) },
            unlocked() { return hasChallenge('c',11) },
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\n Finally, you're in the big leagues. Boosts Christmas cheer by 1.1x\n\n"
                txt = txt + formatWhole(getBuyableAmount(this.layer, this.id)) + " saplings\n"
                txt = txt + "Boosts Christmas cheer gain by " + format(data.effect) + "x\n"
                txt = txt + "Requires " + format(data.cost) + " pinecones"
                return txt
            },
            effect(x) {
                base = new Decimal(1.1)
                if (hasUpgrade('s',41)) base = base.add(upgradeEffect('s',41))
                eff = base.pow(x)
                if (hasUpgrade('c',11)) eff = eff.times(upgradeEffect('c',11))
                if (hasUpgrade('l',22)) eff = eff.times(upgradeEffect('l',22))
                return eff
            },
            canAfford() { return !inChallenge('c', 11) && player[this.layer].pinecones.gte(this.cost()) },
            buy() {
                player[this.layer].pinecones = player[this.layer].pinecones.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
        },
    }
})

const SNOWFLAKE_UPGRADE_COST_SCALE = new Decimal(7)
const SNOWFLAKE_OUTER_UPGRADE_COST_SCALE = new Decimal(1e5)
const SNOWDRIFT_EFFECT = new Decimal(0.2)
const SNOWSTORM_EFFECT = new Decimal(0.01)
const SNOWFLAKE_COST_BASE = new Decimal(10)

function snowflakeUpgradeCost() {
    let innerCount = player.s.upgrades.filter(id => [22, 23, 31, 33, 42, 43].includes(id)).length
    let outerCount = player.s.upgrades.filter(id => [11, 21, 24, 41, 44, 51].includes(id)).length
    let cost = SNOWFLAKE_UPGRADE_COST_SCALE
    if (hasUpgrade('s',42)) cost = cost.sub(upgradeEffect('s',42))

    let outerCost = SNOWFLAKE_OUTER_UPGRADE_COST_SCALE
    if (hasUpgrade('s',51)) outerCost = outerCost.sub(upgradeEffect('s',51))

    if (inChallenge('c', 11)) return outerCost.pow(player.s.upgrades.length).times(SNOWFLAKE_COST_BASE)
    return cost.pow(innerCount).times(outerCost.pow(outerCount)).times(SNOWFLAKE_COST_BASE)
}

addLayer("s", {
    name: "snowflakes", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "S", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
        snowdrift: new Decimal(10),
        snowstorm: new Decimal("1e10"),
        snowflakesSpent: new Decimal(0),
    }},
    color: "#ffffff",
    branches: ['m'],
    requires: new Decimal("2e20"), // Can be a function that takes requirement increases into account
    resource: "snowflakes", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    base: 100,
    exponent: 0.1, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('s',23)) mult = mult.times(upgradeEffect(this.layer,23))
        if (hasUpgrade('s',11)) mult = mult.times(upgradeEffect(this.layer,11))
        if (hasUpgrade('c',12)) mult = mult.times(upgradeEffect('c',12))
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    passiveGeneration() { 
        return hasUpgrade('c',22) ? 1 : 0 
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            let keep = []

            if (hasMilestone('y',2)) keep.push("milestones")
            if (hasUpgrade('c',12)) keep.push("upgrades")
            if (hasUpgrade('c',12)) player.s.snowflakesSpent = new Decimal(0)

            layerDataReset("s", keep)
        }
    },
    effect() {
        if (player[this.layer].points.lte(new Decimal(0))) return new Decimal(1)

        snowdrift = player.s.snowdrift
        if (hasUpgrade('s',22)) snowdrift = snowdrift.add(upgradeEffect(this.layer,22))
        if (hasUpgrade('s',21)) snowdrift = snowdrift.times(upgradeEffect(this.layer,21))

        exSnownent = SNOWDRIFT_EFFECT
        if (hasUpgrade('s',33)) exSnownent = exSnownent.add(upgradeEffect(this.layer,33))
        
        snowstorm = player.s.snowstorm
        if (hasUpgrade('c',22)) snowstorm = snowstorm.times(upgradeEffect('c',22))
        if (hasUpgrade('l',23)) snowstorm = snowstorm.times(upgradeEffect('l',23))

        exStormment = SNOWSTORM_EFFECT
        if (hasUpgrade('s',24)) exStormment = exStormment.add(upgradeEffect('s',24))

        if (inChallenge('c', 12)) return Decimal.max(1, player[this.layer].points.pow(exStormment))

        if (player[this.layer].points.lte(snowdrift)) return player[this.layer].points.add(new Decimal(2))
        if (player[this.layer].points.lte(snowstorm)) return player[this.layer].points.add(new Decimal(2)).sub(snowdrift).pow(exSnownent).add(snowdrift)
        return player[this.layer].points.add(new Decimal(2)).sub(snowstorm).pow(exStormment).add(snowstorm).sub(snowdrift).pow(exSnownent).add(snowdrift)
    },
    effectDescription() {
        return "which are multiplying Christmas cheer by " + format(tmp.s.effect) + "x"
    },
    tabFormat: [
        ["infobox","lore"],
        "main-display",
		["display-text",
			function() {
                if (inChallenge('c', 12)) return 'The snowdrift is unnoticeable during the storm and has no effect.'

                snowBase = player.s.snowdrift
                if (hasUpgrade('s',22)) snowBase = player.s.snowdrift.add(upgradeEffect(this.layer,22))
                if (hasUpgrade('s',21)) snowBase = snowBase.times(upgradeEffect(this.layer,21))
                return 'A snowdrift starts forming at ' + format(snowBase) + ' snowflakes.'
            },
				{}],
		["display-text",
			function() {
                if (inChallenge('c', 12)) return ''

                snowBase = player.s.snowdrift
                if (hasUpgrade('s',22)) snowBase = player.s.snowdrift.add(upgradeEffect(this.layer,22))
                if (hasUpgrade('s',21)) snowBase = snowBase.times(upgradeEffect(this.layer,21))
                exSnownent = SNOWDRIFT_EFFECT
                if (hasUpgrade('s',33)) exSnownent = exSnownent.add(upgradeEffect(this.layer,33))
                return 'Snowflakes above ' + format(snowBase) + ' have their bonus raised to the power of ' + format(exSnownent)
            },
				{}],
		"blank",
		["display-text",
			function() {
                if (inChallenge('c', 12)) return 'The snowstorm starts immediately.'

                snowBase = player.s.snowstorm
                if (hasUpgrade('c',22)) snowBase = snowBase .times(upgradeEffect('c',22))
                return 'A snowstorm starts forming at ' + format(snowBase) + ' snowflakes.'
            },
				{}],
		["display-text",
			function() {
                snowBase = player.s.snowstorm
                if (hasUpgrade('c',22)) snowBase = snowBase.times(upgradeEffect('c',22))
                exStormment = SNOWSTORM_EFFECT
                if (hasUpgrade('s',24)) exStormment = exStormment.add(upgradeEffect('s',24))
                if (inChallenge('c', 12)) return 'Snowflakes have their bonus raised to the power of ' + format(exStormment)
                return 'Snowflakes above ' + format(snowBase) + ' have their bonus raised to the power of ' + format(exStormment)
            },
				{}],
		"blank",
		"prestige-button",
		"milestones", 
        "blank", 
		["display-text",
			function() {
                if (inChallenge('c', 11)) return ''

                cost = SNOWFLAKE_UPGRADE_COST_SCALE
                if (hasUpgrade('s',42)) cost = cost.sub(upgradeEffect('s',42))
                if (hasMilestone('s',2)) return "Each snowflake upgrade bought muitiplies the cost of all snowflake upgrades by " + format(cost) + "x"
            },
				{}],
		["display-text",
			function() {
                let outerCost = SNOWFLAKE_OUTER_UPGRADE_COST_SCALE
                if (hasUpgrade('s',51)) outerCost = outerCost.sub(upgradeEffect('s',51))

                if (inChallenge('c', 11) && hasMilestone('s',2)) return "Each snowflake upgrade bought multiplies the cost of all snowflake upgrades by " + format(outerCost) + "x"
                
                if (hasMilestone('s',2) && getBuyableAmount('y',23).gte(1)) return "Each outer snowflake upgrade bought muitiplies the cost of all snowflake upgrades by " + format(outerCost) + "x"
            },
				{}],
		["display-text",
			function() {
                if (inChallenge('c', 11) && hasMilestone('s',2)) return "Outer snowflake upgrades do not require an adjacent upgrade in this challenge."
                if (hasMilestone('s',2) && getBuyableAmount('y',23).gte(1)) return "Outer snowflake upgrades require at least one adjacent snowflake upgrade to be purchased first."
            },
				{}],
        "blank", 
        "upgrades"],
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "s", description: "S: Reset for snowflakes", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    shouldNotify() {
        return [22,23,31,33,42,43].some(id =>
            !hasUpgrade('s', id) && tmp.s.upgrades[id].unlocked && canAffordUpgrade('s', id)
        )
    },
    layerShown(){return player.t.unlocked},
    infoboxes: {
        lore: {
            title: "Dreaming Of A White Christmas",
            body() {
                return "Look! A snowflake! How exciting. You're really getting in the mood now, what with your new tree and the wintry weather outside. You take a peek at your driveway. Oh no! A snowdrift is beginning to form. That's one way to dull your Christmas cheer. You hope that you can find some way to get your spirits up again.";
            },
        },
    },
    milestones: {
        0: {
            requirementDescription: "2 Snowflakes",
            done() {
                return player.s.best.gte(2)
            },
            effectDescription: "Keep all Christmas magic upgrades on Snowflake resets.",
        },
        1: {
            requirementDescription: "5 Snowflakes",
            done() {
                return player.s.best.gte(5)
            },
            effectDescription: "Gain 10% of Christmas magic gain per second.",

        },
        2: {
            requirementDescription: "15 Snowflakes",
            done() {
                return player.s.best.gte(15)
            },
            effectDescription: "Unlock the first 6 Snowflake upgrades.",
        },
    },
    upgrades: {
        22: {
            title: "Get out your snow shovel.",
            description: "Snowdrift starts later based on your Christmas cheer.",
            effect() {
                return player.points.add(1).log(10).times(new Decimal(3))
            },
            effectDisplay() { return "+" + format(upgradeEffect(this.layer, this.id)) },
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        23: {
            title: "Stay inside and read.",
            description: "Greatly boosts snowflake gain.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return new Decimal(10)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        31: {
            title: "Go for a walk and enjoy the weather.",
            description: "The snowflake bonus applies to pinecone gain.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return tmp.s.effect.pow(2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        32: {
            fullDisplay() {
                return "<b>RESPEC UPGRADES</b><br>Does a snowflake reset for no gain."
            },
            notify: false,
            unlocked() {
                return hasMilestone('s',2)
            },
            style() {
                return {
                    transform: "scale(0.65)",
                    fontSize: "15px",
                }
            },
            branches: [[22],[23],[31],[33],[42],[43],],
            onPurchase() {
                player.s.points = player.s.points.plus(player.s.snowflakesSpent)
                player.s.snowflakesSpent = new Decimal(0)
                player.s.upgrades = []
                doReset(this.layer, true)
            }
        },
        33: {
            row:2,
            title: "Salt your driveway.",
            description: "Increase the snowdrift exponent.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return new Decimal(0.3)
            },
            effectDisplay() { return "+" + format(upgradeEffect(this.layer, this.id)) },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        42: {
            row:3,
            title: "Find your toque and mittens.",
            description: "Reduce the cost multiplier of snowflake upgrades.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return new Decimal(2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+" less" },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        43: {
            row:3,
            title: "Buy a snowblower.",
            description: "Christmas magic is boosted by your total snowflake upgrades.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                ups = player[this.layer].upgrades.length
                base = new Decimal(6.25)
                ups = base.pow(ups)
                if (hasChallenge('c',12)) ups = ups.pow(2)
                return ups
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2)
            },
        },
        11: {
            title: "Research fancy shovels.",
            description: "The snowdrift boosts snowflake gain.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                snowBase = player.s.snowdrift
                if (hasUpgrade('s',22)) snowBase = player.s.snowdrift.add(upgradeEffect(this.layer,22))
                if (hasUpgrade('s',21)) snowBase = snowBase.times(upgradeEffect(this.layer,21))
                return snowBase
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',22) || hasUpgrade('s',23) || inChallenge('c',11) },
        },
        21: {
            title: "Clear your neighbour's walkway.",
            description: "Pinecones delay the snowdrift starting threshold",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return Decimal.max(1, player.t.pinecones.add(1).log(10))
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',22) || hasUpgrade('s',31) || inChallenge('c',11)  },
        },
        24: {
            title: "Switch to using sand.",
            description: "Total snowflake upgrades increase the snowstorm exponent.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                ups = player[this.layer].upgrades.length
                base = new Decimal(0.007)
                return base.times(ups)
            },
            effectDisplay() { return "+"+format(upgradeEffect(this.layer, this.id)) },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',23) || hasUpgrade('s',33) || inChallenge('c',11)  },
        },
        41: {
            title: "Shake the snow off of a tree.",
            description: "Add to the sapling plot bases.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return new Decimal(0.1)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',31) || hasUpgrade('s',42) || inChallenge('c',11)  },
        },
        44: {
            title: "Hire a local teen.",
            description: "Raise Christmas magic gain based on the snowstorm exponent.",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                exStormment = SNOWSTORM_EFFECT
                if (hasUpgrade('s',24)) exStormment = exStormment.add(upgradeEffect('s',24))
                return exStormment.add(new Decimal(1))
            },
            effectDisplay() { return "^"+format(upgradeEffect(this.layer, this.id)) },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',33) || hasUpgrade('s',43) || inChallenge('c',11)  },
        },
        51: {
            title: "Clear the sidewalks.",
            description: "Reduce cost scaling for the outer snowflake upgrades",
            cost() {
                return snowflakeUpgradeCost()
            },
            onPurchase() {
                player.s.snowflakesSpent = player.s.snowflakesSpent.plus(tmp.s.upgrades[this.id].cost)
            },
            effect() {
                return new Decimal(9e4)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+" less" },
            unlocked() {
                return hasMilestone('s',2) && getBuyableAmount('y', 23).gte(1)
            },
            canAfford() { return hasUpgrade('s',42) || hasUpgrade('s',43) || inChallenge('c',11)  },
        },
    },
})

addLayer("y", {
    name: "yule logs", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "Y", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
        hearthFlames: new Decimal(0),
        hearthFlamesSpent: new Decimal(0),
        sparks: new Decimal(0)
    }},
    color: "#faa200",
    branches: ['t'],
    requires: new Decimal("25"), // Can be a function that takes requirement increases into account
    unlockRequires() {
        return player.points.gte(new Decimal("3e55"))
    },
	roundUpCost: true,
    resource: "yule logs", // Name of prestige currency
    baseResource: "trees", // Name of resource prestige is based on
    tooltipLocked() {
        return "Reach 3.00e55 Christmas cheer and 25 trees to unlock Yule Logs (You have " + format(player.points) + " and " + formatWhole(player.t.points) + ")"
    },
    baseAmount() {return player.t.points}, // Get the current amount of baseResource
    type: "static", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    base: 1.66,
    exponent: 0.55, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    effect() {
        return player.y.points
    },
    effectDescription() {
        return "which are providing you with <b>" + formatWhole(tmp.y.effect) + "</b> Hearth Flames"
    },
    update(diff) {
		if (getBuyableAmount('y',24).gte(1)) player[this.layer].sparks = player[this.layer].sparks.add(buyableEffect('y',24).times(diff));
	},
    onPrestige(gain) {
        player.y.hearthFlames = player.y.hearthFlames.add(gain)
    },
    shouldNotify() {
        return canBuyBuyable('y',21) || canBuyBuyable('y',22) || canBuyBuyable('y',23) || canBuyBuyable('y',24)
    },
    row: 2, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "Y", description: "Y: Reset for yule logs", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    tabFormat: {
        "Main Tab": {
            content: [
                ["infobox","lore"],
                "main-display",
                ["display-text",
                    function() {return 'Yule Logs beyond your current fireplace count have no effect.'},
                        {}],
                "blank",
                "prestige-button",
                "blank",
                "milestones",
                "blank",
            ]
        },
        "Fireplaces": {
            content: [
                ["infobox","lore"],
                "main-display",
                ["display-text",
                    function() {return 'Yule Logs beyond your current fireplace count have no effect.'},
                        {}],
                "blank",
                "prestige-button",
                "blank",
                ["display-text",
                    function() {return 'You have ' + formatWhole(player.y.hearthFlames) + ' Hearth Flames to spend'},
                        {}],
                "blank",
                ["display-text",
                    function() {return 'You have allocated ' + formatWhole(player.y.hearthFlamesSpent) + " Hearth Flames"},
                        {}],
                "blank",
                "buyables",
                "blank",
            ]
        },
        "Sparks": {
            content: [
                ["infobox","lore"],
                "main-display",
                "prestige-button",
                "blank",
                ["display-text",
                    function() {return 'You have ' + formatWhole(player.y.sparks) + ' sparks'},
                        {}],
                "blank",
                ["display-text",
                    function() {return 'Your yule logs produce ' + formatWhole(buyableEffect('y',24)) + " sparks per second"},
                        {}],
                "blank",
                ["display-text",
                    function() {
                        sparkBonus = player.y.sparks.add(1).log(2).pow(3)
                        if(hasUpgrade('c',31)) sparkBonus = sparkBonus.pow(upgradeEffect('c',31))
                        return 'Sparks multiply pinecone gain by ' + format(sparkBonus) + "x"
                    },
                        {}],
            ],
            unlocked() {
                return getBuyableAmount('y',24).gte(1)
            }
        }
    },
    infoboxes: {
        lore: {
            title: "The Ghost Of Christmas Past",
            body() {
                return "Wow. The past few days have been so great. You've tucked yourself into bed, and fall into a deep slumber. You're awoken to a gust of wind. A spirit stands above your bed. \"You have to remember! Remember your past... Sitting by the fire with your family...\" You decide that you should probably listen to the ghost. That was scary! Hopefully that was just a one off...";
            },
        },
    },
    milestones: {
        0: {
            requirementDescription: "1 Yule Log",
            done() {
                return player.y.best.gte(1)
            },
            effectDescription: "Keep Christmas Magic upgrades on all resets.",
        },
        1: {
            requirementDescription: "2 Yule Logs",
            done() {
                return player.y.best.gte(2)
            },
            effectDescription: "Keep the first 4 tree milestones on all resets.",

        },
        2: {
            requirementDescription: "3 Yule Logs",
            done() {
                return player.y.best.gte(3)
            },
            effectDescription: "Keep the first three snowflake milestones on all resets.",
        },
    },
    buyables: {
        11: {
            title: "Respec Hearth Flames",
            cost(x) { return new Decimal(0) },
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "Does a yule log reset for no gain."
                return txt
            },
            canAfford() { return true },
            buy() {
                player.y.hearthFlames = player.y.hearthFlames.plus(player.y.hearthFlamesSpent)
                player.y.hearthFlamesSpent = new Decimal(0)
                setBuyableAmount("y", 21, new Decimal(0))
                setBuyableAmount("y", 22, new Decimal(0))
                setBuyableAmount("y", 23, new Decimal(0))
                doReset(this.layer, true)
            },
            style() {
                return {
                    width: "180px",
                    height: "80px",
                    fontSize: "10px",
                    marginBottom: "10px",
                }
            },
        },
        21: {
            title: "Baby's First Christmas",
            cost() { return new Decimal(1) },
            unlocked() { return player.t.unlocked},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nThe year that started it all. \n\nUnlocks three new Christmas magic upgrades and cubes the effect of 'Plan your shopping list.'\n\n"
                txt = txt + "Requires " + format(data.cost) + " Hearth Flames"
                return txt
            },
            effect() {
                return new Decimal(3)
            },
            canAfford() {
                return player[this.layer].hearthFlames.gte(this.cost()) &&
                    getBuyableAmount(this.layer, this.id).lt(1)
            },
            buy() {
                player[this.layer].hearthFlames = player[this.layer].hearthFlames.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player[this.layer].hearthFlamesSpent = player[this.layer].hearthFlamesSpent.add(this.cost())
            },
            style() {
                return {
                    backgroundColor: getBuyableAmount(this.layer, this.id).gte(1) ? "#eebe22":"#59452f",
                }
            },
        },
        22: {
            title: "Steps Around The Christmas Tree",
            cost() { return new Decimal(1) },
            unlocked() { return player.s.unlocked},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nAround and around. Look at you go. \n\nUnlock the third sapling plot and raise pinecone gain base based on trees.\n\n"
                txt = txt + "Boost: ^" + format(data.effect) + "\n"
                txt = txt + "Requires " + format(data.cost) + " Hearth Flames"
                return txt
            },
            effect() {
                if (player.t.points.lte(0)) return new Decimal(1)
                return player.t.points.add(1).log(10).add(1)
            },
            canAfford() {
                return player[this.layer].hearthFlames.gte(this.cost()) &&
                    getBuyableAmount(this.layer, this.id).lt(1)
            },
            buy() {
                player[this.layer].hearthFlames = player[this.layer].hearthFlames.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player[this.layer].hearthFlamesSpent = player[this.layer].hearthFlamesSpent.add(this.cost())
            },
            style() {
                return {
                    backgroundColor: getBuyableAmount(this.layer, this.id).gte(1) ? "#eebe22":"#59452f",
                }
            },
        },
        23: {
            title: "We Built A Snowman",
            cost() { return new Decimal(1) },
            unlocked() { return player.y.unlocked},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nIt was three times your size! \n\nUnlocks six new snowflake upgrades and improves the 5 snowflake milestone (10% -> 100%).\n\n"
                txt = txt + "Requires " + format(data.cost) + " Hearth Flames"
                return txt
            },
            effect() {
                return getBuyableAmount(this.layer, this.id).gte(new Decimal (1))
            },
            canAfford() {
                return player[this.layer].hearthFlames.gte(this.cost()) &&
                    getBuyableAmount(this.layer, this.id).lt(1)
            },
            buy() {
                player[this.layer].hearthFlames = player[this.layer].hearthFlames.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player[this.layer].hearthFlamesSpent = player[this.layer].hearthFlamesSpent.add(this.cost())
            },
            style() {
                return {
                    backgroundColor: getBuyableAmount(this.layer, this.id).gte(1) ? "#eebe22":"#59452f",
                }
            },
        },
        24: {
            title: "We Needed A Fourth Stocking",
            cost() { return new Decimal(1) },
            unlocked() { return player.c.unlocked},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nLife would never be the same. \n\nUnlocks sparks, produced based on your yule logs.\n\n"
                txt = txt + "Requires " + format(data.cost) + " Hearth Flames"
                return txt
            },
            effect() {
                sparkMult = new Decimal(1)
                if (hasUpgrade('l',24)) sparkMult = sparkMult.times(upgradeEffect('l',24))
                return player.y.points.pow(3).times(sparkMult)
            },
            canAfford() {
                return player[this.layer].hearthFlames.gte(this.cost()) &&
                    getBuyableAmount(this.layer, this.id).lt(1)
            },
            buy() {
                player[this.layer].hearthFlames = player[this.layer].hearthFlames.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player[this.layer].hearthFlamesSpent = player[this.layer].hearthFlamesSpent.add(this.cost())
            },
            style() {
                return {
                    backgroundColor: getBuyableAmount(this.layer, this.id).gte(1) ? "#eebe22":"#59452f",
                }
            },
        },
        31: {
            title: "Holiday Break",
            cost() { return new Decimal(1) },
            unlocked() { return player.l.unlocked},
            display() {
                let data = tmp[this.layer].buyables[this.id]
                let txt = ""
                txt = txt + "\nI made so many new friends that year! \n\nUnlocks a third Side Hustle.\n\n"
                txt = txt + "Requires " + format(data.cost) + " Hearth Flames"
                return txt
            },
            canAfford() {
                return player[this.layer].hearthFlames.gte(this.cost()) &&
                    getBuyableAmount(this.layer, this.id).lt(1)
            },
            buy() {
                player[this.layer].hearthFlames = player[this.layer].hearthFlames.sub(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player[this.layer].hearthFlamesSpent = player[this.layer].hearthFlamesSpent.add(this.cost())
            },
            style() {
                return {
                    backgroundColor: getBuyableAmount(this.layer, this.id).gte(1) ? "#eebe22":"#59452f",
                }
            },
            unlocked() {
                return player.l.unlocked
            }
        },
    },
    layerShown(){return player.s.unlocked},
})

addLayer("c", {
    name: "cash", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "C", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "#70e224",
    branches: [['t'],['s']],
    requires: new Decimal("4e175"), // Can be a function that takes requirement increases into account
	roundUpCost: true,
    resource: "cash", // Name of prestige currency
    baseResource: "Christmas cheer", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    base: 2,
    exponent: 0.05, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('l',25)) mult = mult.times(upgradeEffect('l',25))
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 2, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "C", description: "C: Reset for cash", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    tabFormat: {
        "Main Tab": {
            content: [
                ["infobox","lore"],
                "main-display",
                "blank",
                "prestige-button",
                "blank",
                ["display-text",
                    function() {return 'Your best cash is ' + formatWhole(player.c.best) },
                        {}],
                "blank",
                "upgrades",
            ]
        },
        "Side Hustles": {
            content: [
                ["infobox","lore"],
                "main-display",
                "prestige-button",
                "blank",
                ["display-text",
                    function() {return 'Side Hustles reset your snowflake upgrades.'},
                        {}],
                "blank",
                "challenges",
            ],
            unlocked() {
                return hasUpgrade('c',13)
            }
        }
    },
    infoboxes: {
        lore: {
            title: "The Ghost Of Christmas Present",
            body() {
                return "You awake with a start, once again. Above you is another ghost, this time extending a hand and inviting you along. You accept, and are shown pictures of all the numbers you have going up. You feel like you should be doing more. It is almost Christmas. Perhaps you can work a little harder to make it better for your family.";
            },
        },
    },
    layerShown(){return player.y.unlocked},
    upgrades: {
        11: {
            title: "Buy saplings from the nursery.",
            description: "Autobuys sapling plots, and multiplies their effect.",
            cost() {
                return new Decimal(1)
            },
            effect() {
                return new Decimal(100)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        },
        12: {
            title: "Subscribe to Weather Insiders.",
            description: "Keep snowflake upgrades on all resets and boost snowflake gain.",
            cost() {
                return new Decimal(50)
            },
            effect() {
                return new Decimal(2500)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        },
        13: {
            title: "Pay a recruiter to pass around your resume.",
            description: "Unlocks Side Hustles.",
            cost() {
                return new Decimal(500)
            },
        },
        21: {
            title: "Contract out lumberjacking.",
            description: "Autobuy trees, and they reset nothing. Divide tree cost based on best cash.",
            cost() {
                return new Decimal(1000)
            },
            effect() {
                return player.c.best.add(1).pow(1.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() { return hasChallenge('c',11) },
        },
        22: {
            title: "Build snow fences.",
            description: "Produce 100% of snowflakes gain per second, and boosts snowstorm start based on best cash.",
            cost() {
                return new Decimal("1e5")
            },
            effect() {
                return Decimal.max(1, player.c.best.add(1).log(10)).pow(3)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
            unlocked() { return hasChallenge('c',12) },
        },
        31: {
            title: "Acquire premium kindling.",
            description: "Legacy essence adds an exponent to the sparks effect.",
            cost() {
                return new Decimal("1e20")
            },
            effect() {
                return Decimal.max(1, player.l.best.times(new Decimal(0.1)).add(1))
            },
            effectDisplay() { return "^"+format(upgradeEffect(this.layer, this.id)) },
            unlocked() { return hasChallenge('c',21) },
        },
    },
    challenges: {
    11: {
        name: "Become An Influencer",
        challengeDescription: "You can't buy saplings. Every snowflake upgrades scales by the outer snowflake scale, but you can buy any snowflake upgrade.<br>",
        goalDescription: "Reach 1e95 Christmas cheer",
        rewardDescription: "Unlock the fourth sapling plot and a new cash upgrade.",
        onEnter() {
            player.s.upgrades = []
            player.s.snowflakesSpent = new Decimal(0)
        },
        canComplete: function() {return player.points.gte(1e95)},
    },
    12: {
        name: "Snowplow Driver",
        challengeDescription: "The snowstorm effect starts immediately. Snowdrifts still form, but do not affect the snowflake effect.<br>",
        onEnter() {
            player.s.upgrades = []
            player.s.snowflakesSpent = new Decimal(0)
        },
        goalDescription: "Reach 1e170 Christmas cheer",
        rewardDescription: "Square the effect of 'Buy a snowblower.', and unlock a new cash upgrade.",
        canComplete: function() {return player.points.gte("1e170")},
    },
    21: {
        name: "Work Seasonal Retail",
        challengeDescription: "Lock Christmas magic gain at 1, only multiplied by 'Essence of Magic'. Disables ALL Christmas magic production, and resets magic upgrades.<br>",
        onEnter() {
            player.s.upgrades = []
            player.m.upgrades = []
            player.s.snowflakesSpent = new Decimal(0)
        },
        goalDescription: "Reach 1e72 Christmas cheer",
        rewardDescription: "Boosts Christmas cheer by the effect of 'Plan your shoppong list.', and unlock a new cash upgrade.",
        canComplete: function() {return player.points.gte("1e72")},
        unlocked() {
            return getBuyableAmount('y',31).gte(1)
        },
    },
}
})

const LEGACY_REQUIRES = new Decimal("1e290")
const LEGACY_BASE = new Decimal("1e15")
const LEGACY_GROWTH = 2

function legacyCost(owned) {
    let steps = Decimal.pow(LEGACY_GROWTH, owned).sub(1)
    return LEGACY_REQUIRES.times(LEGACY_BASE.pow(steps))
}

function legacyTotalAt(cheer) {
    if (cheer.lt(LEGACY_REQUIRES)) return new Decimal(0)
    let orders = cheer.div(LEGACY_REQUIRES).max(1).log(LEGACY_BASE)
    return orders.add(1).log(LEGACY_GROWTH).floor().add(1)
}

addLayer("l", {
    name: "legacy essence",
    symbol: "L",
    position: 2,
    startData() { return { 
        unlocked: false, 
        points: new Decimal(0) 
    }},
    color: "#286b2e",
    branches: ['s'],
    requires: new Decimal("1e290"),
    roundUpCost: true,
    resource: "legacy essence",
    baseResource: "Christmas cheer",
    baseAmount() { return player.points },
    type: "static",
    base: new Decimal(2),
    exponent: 1,
    roundUpCost: true,
    hotkeys: [
        {key: "L", description: "L: Reset for legacy essence", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    gainMult() { 
        return new Decimal(1) },
    gainExp() { 
        return new Decimal(1) 
    },
    row: 2,
    getNextAt(canMax) {
        let owned = player[this.layer].points
        return legacyCost(owned)
    },
    effect() {
        base = new Decimal(10)
        return base.pow(player.l.points)
    },
    effectDescription() {
        return "which are providing a Legacy Boost of " + format(tmp.l.effect) + "x"
    },
    canBuyMax() { 
        return false 
    },
    tabFormat: [
        ["infobox","lore"],
        "main-display",
        "prestige-button",
        "blank",
        ["display-text", function() {
            if (!hasUpgrade("l",31)) return "Each of the first 5 legacy essence upgrade increase the cost of other essences. "
            return ""
        }],
        "blank",
        "upgrades",
    ],
        getResetGain() {
        if (!this.canBuyMax()) return new Decimal(1)
        return legacyTotalAt(player.points).sub(player[this.layer].points).max(1)
    },
    infoboxes: {
        lore: {
            title: "The Ghost Of Christmas Future",
            body() {
                return "This time, you don't even try to fall asleep again. Sure enough, a third ghost appears. It tells you that you need to see what all these numbers going up lead to. What legacy will you leave behinf? This worries you greatly. You will have to ensure that all that you do this year is thoughtful, purposeful, and kind.";
            },
        },
    },
    layerShown() { return player.c.unlocked },
    upgrades: {
        11: {
            fullDisplay() {
                return "<b>RESPEC UPGRADES</b><br>Does a legacy essence reset for no gain."
            },
            notify: false,
            unlocked() {
                return !hasUpgrade('l',31)
            },
            style() {
                return {
                    transform: "scale(0.8)",
                    fontSize: "15px",
                }
            },
            onPurchase() {
                player.l.upgrades = []
                doReset(this.layer, true)
            }
        },
        21: {
            fullDisplay() { 
                base = new Decimal("1e225")
                scaleEm = new Decimal("1e35")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                if (hasUpgrade('l',31)) req = base
                return "<b>Essence of Magic</b><br><br>Multiply Christmas Magic by the Legacy Boost.<br><br>Requires "+formatWhole(player.m.points)+"/"+formatWhole(req)+" Christmas magic" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() {
                base = new Decimal("1e225   ")
                if (hasUpgrade('l',31)) return player.m.points.gte(base) 
                scaleEm = new Decimal("1e35")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                return player.m.points.gte(req) && player.l.unlocked
            },
        },
        22: {
            fullDisplay() { 
                base = new Decimal(110)
                scaleEm = new Decimal(10)
                scaleEm = scaleEm.times(player.l.upgrades.length)
                req = base.add(scaleEm)
                if (hasUpgrade('l',31)) req = base
                return "<b>Essence of Saplings</b><br><br>Multiply your sapling plots by the Legacy Boost.<br><br>Requires "+formatWhole(player.t.points)+"/"+formatWhole(req)+" trees" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() {
                base = new Decimal(110)
                if (hasUpgrade('l',31)) return player.t.points.gte(base) 
                scaleEm = new Decimal(10)
                scaleEm = scaleEm.times(player.l.upgrades.length)
                req = base.add(scaleEm)
                return player.t.points.gte(req)  && player.l.unlocked
            },
        },
        23: {
            fullDisplay() { 
                base = new Decimal("1e35")
                scaleEm = new Decimal("1e5")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                if (hasUpgrade('l',31)) req = base
                return "<b>Essence of Snow</b><br><br>Multiply the snowstorm threshold by the Legacy Boost.<br><br>Requires "+formatWhole(player.s.points)+"/"+formatWhole(req)+" snowflakes" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() {
                base = new Decimal("1e35")
                if (hasUpgrade('l',31)) return player.s.points.gte(base) 
                scaleEm = new Decimal("1e5")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                return player.s.points.gte(req)  && player.l.unlocked
            },
        },
        24: {
            fullDisplay() { 
                base = new Decimal(8)
                scaleEm = new Decimal(1)
                scaleEm = scaleEm.times(player.l.upgrades.length)
                req = base.add(scaleEm)
                if (hasUpgrade('l',31)) req = base
                return "<b>Essence of Sparks</b><br><br>Multiply sparks by the Legacy Boost.<br><br>Requires "+formatWhole(player.y.points)+"/"+formatWhole(req)+" yule logs" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() { 
                base = new Decimal(8)
                if (hasUpgrade('l',31)) return player.y.points.gte(base) 
                scaleEm = new Decimal(1)
                scaleEm = scaleEm.times(player.l.upgrades.length)
                req = base.add(scaleEm)
                return player.y.points.gte(req) && player.l.unlocked
            },
        },
        25: {
            fullDisplay() { 
                base = new Decimal("1e6")
                scaleEm = new Decimal("1e3")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                if (hasUpgrade('l',31)) req = base
                return "<b>Essence of Cash</b><br><br>Multiply cash gain by the Legacy Boost.<br><br>Requires "+formatWhole(player.c.points)+"/"+formatWhole(req)+" cash" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() { 
                base = new Decimal("1e6")
                if (hasUpgrade('l',31)) return player.c.points.gte(base) 
                scaleEm = new Decimal("1e3")
                scaleEm = Decimal.max(1,scaleEm.pow(player.l.upgrades.length))
                req = base.times(scaleEm)
                return player.c.points.gte(req) && player.l.unlocked
            },
        },
        31: {
            fullDisplay() { 
                req = new Decimal(5)
                return "<b>Essence of Legacy</b><br><br>Essence Upgrades no longer scale based on bought upgrades.<br><br>Requires "+formatWhole(player.l.points)+"/"+formatWhole(req)+" legacy essence" 
            },
            cost: new Decimal(0),
            effect() {
                return tmp.l.effect
            },
            canAfford() { return player.l.points.gte(5) },
        },
    }
})
