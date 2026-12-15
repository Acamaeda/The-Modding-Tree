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
                if (hasUpgrade("S", 22) || tmp[this.layer].tabFormat["Buyables"].unlocked) return true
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
                layerDataReset("S")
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
        if (layers[resettingLayer].row <= this.row) return
        
        let keep = []
        let keptUpgs = []
        if (hasMilestone("anp", 2)) {
            keptUpgs = player[this.layer].upgrades.filter(id => Math.floor(id / 10) === 1)
        }
        
        layerDataReset(this.layer, keep)
        player[this.layer].upgrades = keptUpgs
    }
})
addLayer("anp", {
    name: "Antiparticles",
    "symbol": "anp",
    row: 1,
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
        spendMode: 0,
        antiprotonSpent: new Decimal(0),
        antineutronSpent: new Decimal(0),
        antielectronSpent: new Decimal(0),
        total: new Decimal(0)
    }},
    layerShown() {
        return hasUpgrade("S", 25) || player[this.layer].unlocked
    },
    requires: new Decimal(50000),
    resource: "Antiparticles",
    exponent: 0.5,
    type: "normal",
    baseResource: "Strings",
    baseAmount() { return player.S.points },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade("S", 34)) mult = mult.times(2)
        if (hasUpgrade("anp", 12)) mult = mult.times(1.75)
        mult = mult.times(buyableEffect("S", 12).AntiparticleEffect)
        return mult
    },
    milestones: {
        0: {
            requirementDescription: "1 total Antiparticle",
            effectDescription: "Triple String and PL gain!",
            done() {
                return player[this.layer].total.gte(1)
            }
        },
        1: {
            requirementDescription: "3 total Antiparticles",
            effectDescription: "Double 'Connectivity''s effect.",
            done() {
                return player[this.layer].total.gte(3)
            }
        },
        2: {
            requirementDescription: "10 total Antiparticles",
            effectDescription: "Keep the first 5 String upgrades on reset.",
            done() {
                return player[this.layer].total.gte(10)
            }
        },
        3: {
            requirementDescription: "25 total Antiparticles",
            effectDescription: "Unlock more String upgrades.",
            done() {
                return player[this.layer].total.gte(25)
            }
        },
        4: {
            requirementDescription: "12500 total Antiparticles",
            effectDescription: "Unlock a new layer.",
            done() {
                return player[this.layer].total.gte(12500)
            },
            unlocked() {
                return player[this.layer].total.gte(8500) || hasMilestone("anp", 4)
            }
        }
    },
    spendStates: ["one", "1%", "10%", "100%"],
    getResourceSpent(state) {
        switch (state) {
            case "one": {
                return new Decimal(1)
            }
            case "1%": {
                return player.anp.points.divide(100).floor()
            }
            case "10%": {
                return player.anp.points.divide(10).floor()
            }
            case "100%": {
                return player.anp.points
            }
            default: {
                return new Decimal(0)
            }
        }
    },
    getSpendCost() {
        return this.getResourceSpent(this.spendStates[player.anp.spendMode])
    },
    tabFormat: {
        "Main": {
            content: [
                "main-display",
                "blank",
                ["infobox", "huh"],
                "prestige-button",
                "blank",
                "milestones",
                "blank",
                "clickables",
            ]
        },
        "Upgrades": {
            content: [
                "main-display",
                "prestige-button",
                "upgrades"
            ]
        }
    },
    clickables: {
        11: {
            display() {
                return ["one", "1%", "10%", "100%"][player.anp.spendMode]
            },
            canClick() {
                return true
            },
            onClick() {
                player.anp.spendMode = (player.anp.spendMode + 1) % 4
            },
            style() {
                return {"min-height": "50px", "width": "80px"}
            }
        },
        21: {
            title: "Antiproton",
            display() {
                return `This antiparticle boosts PL.<br>
                Formula: sqrt(antiparticles spent).<br>
                Current: x${format(clickableEffect("anp", 21))}<br>
                About to spend: ${format(layers.anp.getSpendCost())} Antiparticles.`
            },
            canClick() {
                const amount = layers.anp.getSpendCost()
                return amount.gt(0) && player.anp.points.gte(amount)
            },
            onClick() {
                const amount = layers.anp.getSpendCost()
                if (amount.gt(0) && player.anp.points.gte(amount)) {
                    player.anp.points = player.anp.points.sub(amount)
                    player.anp.antiprotonSpent = player.anp.antiprotonSpent.add(amount)
                }
            },
            effect() {
                let effect = player.anp.antiprotonSpent.add(1).pow(0.5)
                return hasUpgrade("anp", 11) ? effect.times(1.25) : effect
            }
        },
        22: {
            title: "Antineutron",
            display() {
                return `This antiparticle boosts String gain.<br>
                Formula: (antiparticles spent)^1.25.<br>
                Current: x${format(clickableEffect("anp", 22))}<br>
                About to spend: ${format(layers.anp.getSpendCost())} Antiparticles.`
            },
            canClick() {
                const amount = layers.anp.getSpendCost()
                return amount.gt(0) && player.anp.points.gte(amount)
            },
            onClick() {
                const amount = layers.anp.getSpendCost()
                if (amount.gt(0) && player.anp.points.gte(amount)) {
                    player.anp.points = player.anp.points.sub(amount)
                    player.anp.antineutronSpent = player.anp.antineutronSpent.add(amount)
                }
            },
            effect() {
                let effect = player.anp.antineutronSpent.pow(1.25).max(1)
                return hasUpgrade("anp", 13) ? effect.times(1.5) : effect
            }
        },
        23: {
            title: "Antielectron",
            display() {
                return `This antiparticle boosts String Upgrade 15 and 23.<br>
                Formula: log10(antiparticles spent).<br>
                Current: x${format(clickableEffect("anp", 23))}<br>
                About to spend: ${format(layers.anp.getSpendCost())} Antiparticles.`
            },
            canClick() {
                const amount = layers.anp.getSpendCost()
                return amount.gt(0) && player.anp.points.gte(amount)
            },
            onClick() {
                const amount = layers.anp.getSpendCost()
                if (amount.gt(0) && player.anp.points.gte(amount)) {
                    player.anp.points = player.anp.points.sub(amount)
                    player.anp.antielectronSpent = player.anp.antielectronSpent.add(amount)
                }
            },
            effect() {
                let effect = player.anp.antielectronSpent.max(1).log10().max(1)
                return hasUpgrade("anp", 14) ? effect.times(1.75) : effect
            }
        }
    },
    color: "#b23cc9",
    infoboxes: {
        huh: {
            title: "Huh, what is this?",
            body: `You come across something extremely tiny.<br>
            But, you <i>recognize</i> it's structure...<br>
            It's the protons, neutrons and electrons you already know.<br>
            <i>But... it's inverted?</i><br>
            You decide to <strong>utilize</strong> the power of those particles.`
        }
    },
    upgrades: {
        11: {
            title: "Nonetheless, a good upgrade",
            description: "x2 String and PL gain. x1.25 the effect of Antiproton.",
            cost: new Decimal(100),
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        },
        12: {
            title: "Tainted",
            description: "x1.75 Antiparticle gain, and add 2 to the base gain of PL.",
            cost: new Decimal(150),
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        },
        13: {
            title: "Hey! This isn't a generic upgr--",
            description: "x1.5 Antineutron's effect.",
            cost: new Decimal(400),
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        },
        14: {
            title: "Antiantigood",
            description: "x1.75 Antielectron's effect, and x4.5 PL.",
            cost: new Decimal(1000),
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        },
        15: {
            title: "Finally!",
            description: "Unlock a second buyable for String.",
            cost: new Decimal(2500),
            unlocked() {
                if (hasChallenge("S", 11)) return true
                else return false
            }
        }
    }
})
