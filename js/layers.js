addLayer("m", {
	name: "Market", symbol: "$", position: 0, row: 0,
	startData() { return { unlocked: true, points: new Decimal(0), mult: new Decimal(1), timer: 0 } },
	color: "#4BDC13", resource: "$", type: "none",
	layerShown() { return true },
	update(diff) {
		player.m.timer += diff
		if (player.m.timer >= 10) { player.m.timer = 0; player.m.mult = new Decimal(0.75 + Math.random() * 0.5) }
	},
	moneyMult() {
		let m = new Decimal(1)
		if (hasUpgrade("u", 12)) m = m.times(2)
		m = m.times(Decimal.pow(1.1, getBuyableAmount("u", 11)))
		return m
	},
	tabFormat: [
		"main-display",
		["display-text", () => "Egg price x" + format(player.m.mult, 2) + " (changes in " + format(10 - player.m.timer, 1) + "s)"],
		["display-text", () => "Basic egg = 1$ base, your $ multiplier x" + format(layers.m.moneyMult())],
		"blank", ["clickable", 11],
	],
	clickables: {
		11: {
			display() { return "Sell all Basic Eggs for " + format(player.points.floor().times(player.m.mult).times(layers.m.moneyMult())) + "$" },
			canClick() { return player.points.gte(1) },
			onClick() {
				let n = player.points.floor()
				player.m.points = player.m.points.add(n.times(player.m.mult).times(layers.m.moneyMult()))
				player.points = player.points.sub(n)
			},
			style: { width: "250px", height: "80px" },
		},
	},
})

addLayer("u", {
	name: "Upgrades", symbol: "U", position: 1, row: 0,
	startData() { return { unlocked: true, points: new Decimal(0) } },
	color: "#F0A032", resource: "upgrade points", type: "none",
	layerShown() { return true },
	tabFormat: [
		["display-text", () => "You have " + format(player.m.points) + "$ and " + format(player.points) + " Basic Eggs"],
		"blank", "upgrades", "blank", "buyables",
	],
	upgrades: {
		11: {
			title: "U4", description: "Boost egg gain by sqrt(log2(current eggs))",
			cost: new Decimal(15), currencyDisplayName: "$", currencyLocation() { return player.m }, currencyInternalName: "points",
			effectDisplay() { return "x" + format(getEggMult(), 2) },
		},
		12: {
			title: "U2", description: "Double your $ gain",
			cost: new Decimal(3), currencyDisplayName: "$", currencyLocation() { return player.m }, currencyInternalName: "points",
		},
	},
	buyables: {
		11: {
			title: "U3", purchaseLimit: new Decimal(10),
			cost(x) { return new Decimal(3).times(Decimal.pow(1.2, x)) },
			display() { return "x1.1 $ gain every level\nLevel " + getBuyableAmount(this.layer, this.id) + "/10\nCost: " + format(this.cost()) + "$\nBoost: x" + format(Decimal.pow(1.1, getBuyableAmount(this.layer, this.id)), 2) },
			canAfford() { return player.m.points.gte(this.cost()) },
			buy() { player.m.points = player.m.points.sub(this.cost()); addBuyables(this.layer, this.id, 1) },
		},
		12: {
			title: "U5", purchaseLimit: new Decimal(10),
			cost(x) { return new Decimal(5).times(Decimal.pow(1.2, x)) },
			display() { return "Unlock crafting\nLevel " + getBuyableAmount(this.layer, this.id) + "/10\nCost: " + format(this.cost()) + " Basic Eggs" },
			canAfford() { return player.points.gte(this.cost()) },
			buy() { player.points = player.points.sub(this.cost()); addBuyables(this.layer, this.id, 1) },
		},
	},
})

addLayer("c", {
	name: "Crafting", symbol: "C", position: 2, row: 0,
	startData() { return { unlocked: true, points: new Decimal(0), fried: new Decimal(0), craftedChicken: 0, job: null } },
	color: "#C8A060", resource: "crafting", type: "none",
	layerShown() { return true },
	update(diff) {
		let j = player.c.job
		if (!j) return
		j.left -= diff
		if (j.left > 0) return
		if (j.id == "fried") player.c.fried = player.c.fried.add(1)
		else if (player.chickens < HIVE_SIZE) { player.chickens += 1; player.c.craftedChicken += 1 }
		else { j.left = 0; return } // hive full: wait for a free slot
		player.c.job = null
	},
	chickenCost() { let n = player.c.craftedChicken; return Decimal.pow(2 + 0.1 * n, n + 1) },
	chickenTime() { return Decimal.pow(10, Math.pow(1.25, player.c.craftedChicken)) },
	unlockedCrafting() { return getBuyableAmount("u", 12).gte(1) },
	tabFormat: [
		["display-text", () => layers.c.unlockedCrafting() ? "You have: " + format(player.points) + " Basic Eggs | " + format(player.c.fried) + " Fried Eggs" : "Locked: buy U5 to unlock crafting"],
		["display-text", () => player.c.job ? "Crafting " + (player.c.job.id == "fried" ? "Fried Egg" : "Basic Chicken") + ": " + format(Math.max(player.c.job.left, 0), 1) + "s left" + (player.c.job.left <= 0 ? " (hive full)" : "") : "Idle"],
		"blank",
		["microtabs", "craft"],
	],
	microtabs: { craft: {
		Items: { content: [["clickable", 11]] },
		Chickens: { content: [["clickable", 12]] },
	} },
	clickables: {
		11: {
			display() { return "Fried Egg\nCost: 3 Basic Eggs\nTime: 5s\nOwned: " + format(player.c.fried) },
			canClick() { return layers.c.unlockedCrafting() && !player.c.job && player.points.gte(3) },
			onClick() { player.points = player.points.sub(3); player.c.job = { id: "fried", left: 5 } },
			style: { width: "250px", height: "130px" },
		},
		12: {
			display() { return "Basic Chicken\nCost: " + format(layers.c.chickenCost(), 2) + " Fried Eggs\nTime: " + format(layers.c.chickenTime(), 1) + "s\nCrafted: " + player.c.craftedChicken + " | Hive: " + player.chickens + "/" + HIVE_SIZE },
			canClick() { return layers.c.unlockedCrafting() && !player.c.job && player.chickens < HIVE_SIZE && player.c.fried.gte(layers.c.chickenCost()) },
			onClick() { let c = layers.c.chickenCost(), t = layers.c.chickenTime(); player.c.fried = player.c.fried.sub(c); player.c.job = { id: "chicken", left: t.toNumber() } },
			style: { width: "250px", height: "130px" },
		},
	},
})
