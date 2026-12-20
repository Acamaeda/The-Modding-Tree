addLayer("ach", {
  name: "Achievements",
  type: "none",
  color: "#FFFF00",
  row: "side",
  achievements: {
    11: {
      name: "Your first step to greatness",
      tooltip: "Get your first Strings.",
      done() {
        return player.S.total.gte(1)
      },
    },
      12: {
        name: "Upgraded",
        tooltip: "Get String Upgrade 15.",
        done() {
          return hasUpgrade("S", 15)
        }
      },
      13: {
        name: "It was all connected",
        tooltip: "Get 10 thousand Strings.",
        done() {
          return player.S.points.gte(10000)
        }
      },
      14: {
        name: "This is... unsafe...",
        tooltip() {
          let letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz "
          let current = ""
          for (let i = 0; i < 11; i++) current += letters[Math.floor(Math.random() * letters.length)]
          return "Get an Antiparticle. Reward?: " + current
        },
        done() {
          return player.anp.points.gte(1)
        }
      }
    }
  }
})
