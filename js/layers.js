addLayer("S", {
    name: "Strings",
    symbol: "S",
    position: 0,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    color: "#e6dcdc",
    requires: new Decimal(10),
    resource: "Strings",
    baseResource: "points",
    baseAmount() {return player.points},
    type: "normal",
    exponent: 0.5,
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade("S", 14)) mult = mult.times(2.5)
        return mult
    },
    gainExp() {
        let expo = new Decimal(1)
        return expo
    },
    row: 0,
    hotkeys: [
        {key: "s", description: "S: Planck Lengths are pretty short. Let's combine them to make Strings!", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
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
            description: "Now we're talking! Multiplies PL gain by 3.",
            cost: new Decimal(5)
        },
        14: {
            title: "Stringification",
            description: "Everything must turn to strings... x2.5 Strings.",
            cost: new Decimal(10)
        },
        15: {
            title: "Maybe it was all a line",
            description: `Strings boosts PL.
            <i>Formula: sqrt(Strings)<i>.`,
            cost: new Decimal(15),
            effect() {
                return player.s.points.sqrt(player.S.points.add(1))
            },
            effectDisplay() {
                return "x" + format(upgradeEffect(this.layer, this.id))
            }
        }
    }
})
