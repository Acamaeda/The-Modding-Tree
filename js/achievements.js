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
        return player.s.total.gte(1)
      }
    }
  }
}
