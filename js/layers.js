addLayer("m", {
	name: "Market", symbol: "$", position: 0, row: 0,
	startData() { return { unlocked: true, points: new Decimal(0), mult: new Decimal(1), timer: 0, sellPct: 100 } },
	color: "#4BDC13", resource: "$", type: "none",
	layerShown() { return true },
	priceMin() { return 0.75 + 0.05 * getBuyableAmount("u", 13).toNumber() },
	priceMax() { return 1.25 + 0.1 * getBuyableAmount("u", 13).toNumber() },
	update(diff) {
		player.m.timer += diff
		if (player.m.timer >= 10) {
			player.m.timer = 0
			let lo = layers.m.priceMin(), hi = layers.m.priceMax()
			player.m.mult = new Decimal(lo + Math.random() * (hi - lo))
		}
	},
	moneyMult() {
		let m = new Decimal(1)
		if (hasUpgrade("u", 12)) m = m.times(2)
		m = m.times(Decimal.pow(1.1, getBuyableAmount("u", 11)))
		return m
	},
	// how many whole items the slider selects (never fractional)
	selected(have) { return have.floor().times(Number(player.m.sellPct) / 100).floor() },
	sell(kind, amount) {
		amount = amount.floor()
		if (amount.lt(1)) return
		let base = kind == "egg" ? 1 : 2.5
		player.m.points = player.m.points.add(amount.times(base).times(player.m.mult).times(layers.m.moneyMult()))
		if (kind == "egg") player.points = player.points.sub(amount)
		else player.c.fried = player.c.fried.sub(amount)
	},
	tabFormat: [
		"main-display",
		["display-text", () => "Price multiplier x" + format(player.m.mult, 2) + " (range " + format(layers.m.priceMin(), 2) + "-" + format(layers.m.priceMax(), 2) + ", changes in " + format(10 - player.m.timer, 1) + "s)"],
		["display-text", () => "Basic Egg = 1$, Fried Egg = 2.5$ base. Your $ multiplier x" + format(layers.m.moneyMult())],
		"blank",
		["display-text", () => "Sell amount: " + player.m.sellPct + "% of your eggs (whole eggs only)"],
		["slider", ["sellPct", 0, 100]],
		"blank",
		["row", [["clickable", 11], ["clickable", 12]]],
		"blank",
		["row", [["clickable", 13], ["clickable", 14]]],
	],
	clickables: {
		11: {
			display() { return "Sell selected Basic Eggs\n" + format(layers.m.selected(player.points), 0) + " eggs for " + format(layers.m.selected(player.points).times(player.m.mult).times(layers.m.moneyMult())) + "$" },
			canClick() { return layers.m.selected(player.points).gte(1) },
			onClick() { layers.m.sell("egg", layers.m.selected(player.points)) },
			style: { width: "250px", height: "100px" },
		},
		12: {
			display() { return "Sell 1 Basic Egg\n" + format(player.m.mult.times(layers.m.moneyMult())) + "$" },
			canClick() { return player.points.gte(1) },
			onClick() { layers.m.sell("egg", new Decimal(1)) },
			style: { width: "250px", height: "100px" },
		},
		13: {
			display() { return "Sell selected Fried Eggs\n" + format(layers.m.selected(player.c.fried), 0) + " eggs for " + format(layers.m.selected(player.c.fried).times(2.5).times(player.m.mult).times(layers.m.moneyMult())) + "$" },
			canClick() { return layers.m.selected(player.c.fried).gte(1) },
			onClick() { layers.m.sell("fried", layers.m.selected(player.c.fried)) },
			style: { width: "250px", height: "100px" },
		},
		14: {
			display() { return "Sell 1 Fried Egg\n" + format(player.m.mult.times(2.5).times(layers.m.moneyMult())) + "$" },
			canClick() { return player.c.fried.gte(1) },
			onClick() { layers.m.sell("fried", new Decimal(1)) },
			style: { width: "250px", height: "100px" },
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
			title: "U5", purchaseLimit: new Decimal(1),
			cost(x) { return new Decimal(5).times(Decimal.pow(1.2, x)) },
			display() { return "Unlock crafting\nLevel " + getBuyableAmount(this.layer, this.id) + "/1\nCost: " + format(this.cost()) + " Basic Eggs" },
			canAfford() { return player.points.gte(this.cost()) },
			buy() { player.points = player.points.sub(this.cost()); addBuyables(this.layer, this.id, 1) },
		},
		13: {
			title: "U6", purchaseLimit: new Decimal(3),
			cost(x) { return new Decimal(20).times(Decimal.pow(1.25, x)) },
			display() { let l = getBuyableAmount(this.layer, this.id).toNumber(); return "Min price +0.05, max price +0.1 per level\nLevel " + l + "/3\nCost: " + format(this.cost()) + "$\nRange now: " + format(0.75 + 0.05 * l, 2) + "-" + format(1.25 + 0.1 * l, 2) },
			canAfford() { return player.m.points.gte(this.cost()) },
			buy() { player.m.points = player.m.points.sub(this.cost()); addBuyables(this.layer, this.id, 1) },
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

addLayer("h", {
	name: "Hive", symbol: "H", position: 3, row: 0,
	startData() { return { unlocked: true, points: new Decimal(0) } },
	color: "#E8C84A", resource: "hive", type: "none",
	layerShown() { return true },
	tabFormat: [
		["display-text", () => "Your Chickens: " + player.chickens + "/" + HIVE_SIZE + " | Basic Egg gain x" + format(Decimal.pow(1.25, player.chickens - 1), 2) + " from chicken count"],
		"blank",
		["raw-html", () => {
			// 5 columns x 10 rows of square slots; first HIVE_SIZE are unlocked, the rest are locked
			let cells = ""
			for (let i = 0; i < 50; i++) {
				let st
				if (i < player.chickens) st = "background:#f5d76e;color:#000;"
				else if (i < HIVE_SIZE) st = "background:#5a4630;color:#aaa;"
				else st = "background:#222;color:#555;"
				let txt = i < player.chickens ? "&#128020;" : (i < HIVE_SIZE ? "" : "&#128274;")
				cells += `<div style="${st}width:60px;height:60px;border:3px solid #281c12;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:30px;">${txt}</div>`
			}
			return `<div style="display:grid;grid-template-columns:repeat(5,60px);gap:6px;justify-content:center;">${cells}</div>`
		}],
	],
})
