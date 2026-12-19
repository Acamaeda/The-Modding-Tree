addLayer("anp", {
    name: "Antiparticles",
    "symbol": "anp",
    branches: ["grv"],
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
        if (hasMilestone("grv", 0)) mult = mult.times(1.25)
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
                if (hasUpgrade("anp", 11)) effect = effect.times(1.25)
                if (hasMilestone("grv", 1)) effect = effect.times(1.66)
                return effect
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
                if (hasUpgrade("anp", 13)) effect = effect.times(1.5)
                if (hasMilestone("grv", 1)) effect = effect.times(1.66)
                return effect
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
                if (hasUpgrade("anp", 14)) effect = effect.times(1.75)
                if (hasMilestone("grv", 1)) effect = effect.times(1.66)
                return effect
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
