import settings from "../config";

const playerListDisplay = new Display();
playerListDisplay.setRenderLoc(100, 100);
playerListDisplay.setBackground("none");

function updateList() {
    if (!settings.settings.listPlayers) {
        playerListDisplay.hide();
        return;
    }
    playerListDisplay.show();

    const players = World.getAllPlayers();
    const realPlayers = players.filter(plr => plr.getUUID().version() === 4); // npcs

    playerListDisplay.clearLines();
    playerListDisplay.setLine(0, "Rendered Players (" + realPlayers.length + ")");

    realPlayers.forEach((plr, index) => {
        const R = 2; // decimal places to round position to

        const line = new DisplayLine(
            plr.getName() +
            (settings.settings.plrListPos ? " > " +  Number(plr.getX().toFixed(R)) + ", " + Number(plr.getY().toFixed(R)) + ", " + Number(plr.getZ().toFixed(R)) : "") +
            (settings.settings.plrListDistance ? " > " + Number(Player.asPlayerMP().distanceTo(plr).toFixed(R)) + "m" : "") +
            (settings.settings.plrListHeldItem ? " > " + (plr.getItemInSlot(0) ? plr.getItemInSlot(0).getName() : "Nothing") : "")
        );

        playerListDisplay.setLine(index + 1, line);
    });
}

function drawBg() {
    if (!settings.settings.listPlayers) return;

    const pad = 5;
    const bgOpacity = settings.settings.listPlayersBgOpacity !== "" ? settings.settings.listPlayersBgOpacity : 70;

    Renderer.drawRect(
            Renderer.color(0, 0, 0, bgOpacity),
        playerListDisplay.getRenderX() - pad, // left
        playerListDisplay.getRenderY() - pad, // top
        playerListDisplay.getWidth() + (pad * 3), // right
        playerListDisplay.getHeight() + (pad * 2) // bottom
    );

    playerListDisplay.render();
}

register("tick", updateList);
register("renderOverlay", drawBg);