addLayer("S", {
    name: "Strings",
    symbol: "S",
    position: 0,
    branches: ["anp"],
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
        if (hasUpgrade("S", 21)) mult = mult.times(3)
        if (hasUpgrade("S", 23)) mult = mult.times(upgradeEffect("S", 23))
        if (hasUpgrade("S", 24)) mult = mult.times(1.75)
        if (hasUpgrade("S", 31)) mult = mult.times(1.5)
        if (hasUpgrade("S", 35)) mult = mult.times(3)
        if (hasMilestone("anp", 0)) mult = mult.times(3)
        if (hasUpgrade("anp", 11)) mult = mult.times(2)
        if (hasMilestone("grv", 0)) mult = mult.times(3)
        mult = mult.times(clickableEffect("anp", 22))
        mult = mult.times(buyableEffect("S", 12).StringEffect)
        return mult
    },
    gainExp() {
        let expo = new Decimal(1)
        return expo
    },
    row: 0,
    tabFormat: {
        "Main": {
            content: [
                "main-display",
                "blank",
                ["infobox", "start"],
                "blank",
                "prestige-button",
                "blank",
                "upgrades"
            ]
        },
        "Buyables": {
            content: [
                "main-display",
                ["infobox", "help"],
                "buyables"
            ],
            unlocked() {
                if (hasUpgrade("S", 22)) return true
                else return false
            }
        },
        "Challenges": {
            content: [
                "main-display",
                ["infobox", "finally"],
                ["infobox", "empowered"],
                "challenges"
            ],
            unlocked() {
                if (hasUpgrade("S", 33)) return true
                else return false
            }
        }
    },
    layerShown(){return true},
    infoboxes: {
        start: {
            title: "A venture into Size...",
            body: `
            You wake up in a vast, dark landscape, full of extremely short lines that they call <i>Planck Lengths</i>.
            <br>
            But suddenly, you had an <strong>idea</strong>. What if we could <i>combine</i> them to make a String?
            `
        },
        help: {
            title: "Some help",
            body: `
            Suddenly, you came across... something. A "buyable", as they call it.
            <br>
            It could help you on the venture into Size. Probably harmless?
            `
        },
        finally: {
            title: "Finally, a challenge!",
            body: `
            You come across a wall made of Strings, with text engraved on it. <i>Honestly, I don't know why.</i><br>
            It says: <i>Infront of you is a challenge. Complete it and <strong>you shall get a reward.</strong></i><br>
            You're... <i>ecstatic</i>. You haven't seen a challenge being given to you now that you have a job, and everything in it was easy.<br>
            <i>But why did you get shrunken down to... <strong>here?</strong></i><br>
            You decide to try the challenge.
            `
        },
        empowered: {
            title: "I feel empowered!",
            body: `
            After completing the challenge, you feel something.<br>
            Something that was <i>waiting for you</i> after you completed it...
            `,
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        }
    },
    challenges: {
        11: {
            name: "Annihilation",
            challengeDescription: "Square root PL.",
            goalDescription: "Gather 10 thousand PL and 250 Strings.",
            rewardDescription: "Completing this challenge shall give you your Antiparticle upgrades.",
            canComplete() {
                return player.points.gte(10000) && player.S.points.gte(250)
            },
            unlocked() {
                if (hasUpgrade("S", 33)) return true
                else return false
            },
            onEnter() {
                layerDataReset("S", ["upgrades", "buyables"])
            }
        }
    },
    buyables: {
        11: {
            title: "Connectivity",
            cost(x) { return new Decimal(250).mul(Decimal.pow(1.01, x)) },
            display() { 
                const amount = getBuyableAmount("S", 11)
                return `
                Connect the strings!<br>
                Per level, multiply PL by 1.05.<br>
                Current effect: x${format(buyableEffect("S", 11))}<br>
                Amount bought: ${amount} / 50<br>
                Cost: ${format(this.cost(amount))}.`},
            canAfford() { 
                return player[this.layer].points.gte(this.cost(getBuyableAmount(this.layer, this.id)))
            },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost(getBuyableAmount(this.layer, this.id)))
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            purchaseLimit: 50,
            unlocked() {
                if (hasUpgrade("S", 22)) return true
                else return false
            },
            effect(x) {
                let effect = Decimal.pow(1.05, x)
                if (hasMilestone("anp", 1)) effect = effect.times(2)
                return effect
            }
        },
        12: {
            title: "Practicality",
            cost(x) { return new Decimal("1e14").mul(Decimal.pow(1.1, x)) },
            display() { 
                const amount = getBuyableAmount("S", 12)
                return `
                A practical buyable.<br>
                Per level, multiply Strings by 1.25 and Antiparticles by 1.1.<br>
                Current String effect: x${format(buyableEffect("S", 12).StringEffect)}<br>
                Current Antiparticle effect: x${format(buyableEffect("S", 12).AntiparticleEffect)}<br>
                Amount bought: ${amount} / 25<br>
                Cost: ${format(this.cost(amount))}.`},
            canAfford() { 
                return player[this.layer].points.gte(this.cost(getBuyableAmount(this.layer, this.id)))
            },
            buy() {
                player[this.layer].points = player[this.layer].points.sub(this.cost(getBuyableAmount(this.layer, this.id)))
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            purchaseLimit: 25,
            unlocked() {
                if (hasUpgrade("anp", 15)) return true
                else return false
            },
            effect(x) {
                let StringEff = Decimal.pow(1.25, x)
                let AntiparticleEff = Decimal.pow(1.1, x)
                return {
                    StringEffect: StringEff,
                    AntiparticleEffect: AntiparticleEff
                }
            }
        }
    },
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
            <br>
            <i>Formula: sqrt(Strings)</i>.`,
            cost: new Decimal(15),
            effect() {
                let effect = player[this.layer].points.sqrt().max(1)
                if (clickableEffect("anp", 23)) effect = effect.times(clickableEffect("anp", 23))
                return effect
            },
            effectDisplay() {
                return "x" + format(upgradeEffect(this.layer, this.id))
            }
        },
        21: {
            title: "Strength in numbers",
            description: "Connect the strings! Triple strings and double PL.",
            cost: new Decimal(30)
        },
        22: {
            title: "Flexibility",
            description: "A nice x6.9 PL and the first buyable.",
            cost: new Decimal(100)
        },
        23: {
            title: "Infinitesimal",
            description: `They gave PL a boost, so now it's time for PL to pay them back.<br>
            PL boosts strings.<br>
            <i>Formula: log10(sqrt(PL)).</i>`,
            cost: new Decimal(1250),
            effect() {
                let effect = player.points.sqrt().max(1).log10().max(1)
                return effect
            },
            effectDisplay() {
                return "x" + format(upgradeEffect(this.layer, this.id))
            }
        },
        24: {
            title: "Conga line",
            description: "x1.75 Strings.",
            cost: new Decimal(5000)
        },
        25: {
            title: "Connected",
            description: "Double PL.",
            cost: new Decimal(12500)
        },
        31: {
            title: "Strings, all strings",
            description: "x1.5 Strings",
            cost: new Decimal("1e6"),
            unlocked() {
                if (hasMilestone("anp", 3)) return true
                else return false
            }
        },
        32: {
            title: "Abundance",
            description: "PL boosts itself.<br><i>Formula: log10(sqrt(PL)^1.25).",
            cost: new Decimal("2.5e6"),
            unlocked() {
                if (hasMilestone("anp", 3)) return true
                else return false
            },
            effect() {
                return Decimal.pow(player.points.sqrt().max(1), 1.25).log10().max(1)
            },
            effectDisplay() {
                return "x" + format(upgradeEffect("S", 32))
            }
        },
        33: {
            title: "Irreversible",
            description: "Unlock a String challenge.",
            cost: new Decimal("2e8"),
            unlocked() {
                if (hasMilestone("anp", 3)) return true
                else return false
            }
        },
        34: {
            title: "Bloom",
            description: "Double Antiparticle gain.",
            cost: new Decimal("1e10"),
            unlocked() {
                if (hasMilestone("anp", 3)) return true
                else return false
            }
        },
        35: {
            title: "Limitless",
            description: "Triple Strings gain.",
            cost: new Decimal("1e12"),
            unlocked() {
                if (hasMilestone("anp", 3)) return true
                else return false
            }
        },
    },
    doReset(resettingLayer) {
        let active = player[this.layer].activeChallenge
        if (layers[resettingLayer].row <= this.row) return
        else if (!active) return
        else {
            player[this.layer].activeChallenge = null
            if (layers[this.layer].challenges[active]?.onExit) layers[this.layer].challenges[active].onExit()
        }
        
        let keep = []
        let keptUpgs = []
        if (hasMilestone("anp", 2)) {
            keptUpgs = player[this.layer].upgrades.filter(id => Math.floor(id / 10) === 1)
        }
        
        layerDataReset(this.layer, keep)
        player[this.layer].upgrades = keptUpgs
    }
})
