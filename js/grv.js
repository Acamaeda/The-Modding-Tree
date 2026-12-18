addLayer("grv", {
  name: "Gravitrons",
  resource: "Gravitrons",
  row: 1,
  position: 1,
  startData() { return {
    unlocked: false,
    points: new Decimal(0),
    total: new Decimal(0)
  }},
  baseResource: "Antiparticles",
  baseAmount() { return player.anp.points },
  type: "static",
  exponent: 0.66,
  layerShown() {
    return hasMilestone("anp", 4)
  },
  requires: new Decimal(25000),
  gainMult() {
    let mult = new Decimal(1)
    return mult
  },
  infoboxes: {
    quantum: {
      title: "Wait, quantum mechanics?",
      body: `You come across a particle. They say it <i>holds gravity together.</i><br>
      But, you think: <i>it's just hypothetical, right?</i><br>
      <i>But you see it. That particle.</i><br>
      You decide to utilize the power of the particle. However it says it cannot be utilized more than <i>once</i> per Gravitron.
      <strong>Unless if <i>you can find a way to siphon multiple at once?</i></strong>`
    }
  },
  milestones: {
    0: {
      requirementDescription() {
        const text = "It holds gravity together... What are you doing?!"
        const textArr = text.split('')
        for (let i = textArr.length - 1; i > 0; i--) {
          let j = Math.floor(Math.random() * (i + 1));
          [textArr[i], textArr[j]] = [textArr[j], textArr[i]];
        }
        return textArr.join('') + " 1 total Gravitron."
      },
      effectDescription() {
        const entries = ["A nice x4 PL, x3 Strings and x1.25 Antiparticles to start off.", "This will be your nightmare.", "What have you done to this world?", "The end is coming."]
        return entries[Math.floor(Math.random() * entries.length)]
      },
      done() {
        return player.grv.total.gte(1)
      }
    }
  }
})
