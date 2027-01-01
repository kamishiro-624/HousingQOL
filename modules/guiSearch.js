const MCChestGui = Java.type("net.minecraft.client.gui.inventory.GuiChest");
const GuiScreen = Java.type("net.minecraft.client.gui.GuiScreen");

let searchText = "";
let isFocused = false;
let isEverythingSelected = false;

// config for box dims
const boxX = 10;
const boxY = 10;
const boxW = 140;
const boxH = 20;

// helper for rendering text
function getVisibleText(text, maxWidth) {
    let visible = text;
    while (visible.length > 0 && Renderer.getStringWidth(visible) > maxWidth) {
        visible = visible.slice(1);
    }
    return visible;
}

// drawing the search bar
function drawGui(mX, mY) {
    GlStateManager.func_179094_E(); // pushMatrix
    Renderer.retainTransforms(true);
    Renderer.translate(0, 0, 250);

    // RENDER STUFF

    let borderColor = isFocused ? Renderer.color(85, 255, 85, 255) : Renderer.color(150, 150, 150, 255);
    if (!isFocused && mX >= boxX && mX <= boxX + boxW && mY >= boxY && mY <= boxY + boxH) {
        borderColor = Renderer.color(85, 255, 85, 150);
    }

    Renderer.drawRect(borderColor, boxX - 1, boxY - 1, boxW + 2, boxH + 2);
    Renderer.drawRect(Renderer.color(20, 20, 20, 220), boxX, boxY, boxW, boxH);

    if (searchText.length > 0) {
        const maxTextWidth = boxW - 10; // padding
        const cursor = (isFocused && Date.now() % 1000 < 500) ? "_" : "";
        const visibleText = getVisibleText(searchText + cursor, maxTextWidth);

        // select all
        if (isEverythingSelected && isFocused) {
            const textWidth = Renderer.getStringWidth(getVisibleText(searchText, maxTextWidth));
            Renderer.drawRect(Renderer.color(50, 110, 220, 180), boxX + 4, boxY + 4, textWidth + 2, 12);
        }

        Renderer.drawString(`&f${visibleText}`, boxX + 5, boxY + 6);
    } else {
        Renderer.drawString(isFocused ? "&f_" : "&7Search items...", boxX + 5, boxY + 6);
    }

    // END RENDER STUFF

    Renderer.retainTransforms(false);
    GlStateManager.func_179121_F(); // popMatrix
}

// find items and draw highlights over them
register("renderItemOverlayIntoGui", (item, x, y, event) => {
    if (!(Client.currentGui.get() instanceof MCChestGui)) return;

    const query = searchText.trim().toLowerCase().normalize("NFKC");
    if (!query) return;

    const text = [item.getName()].concat(Array.from(item.getLore()))
        .map(line => String(line).removeFormatting().toLowerCase().normalize("NFKC"))
        .join("\n");
    const color = text.includes(query)
        ? Renderer.color(85, 255, 85, 30)
        : Renderer.color(0, 0, 0, 70);

    // ewww

    GlStateManager.func_179094_E(); // pushMatrix
    GlStateManager.func_179140_f(); // disableLighting
    GlStateManager.func_179097_i(); // disableDepth
    GL11.glEnable(GL11.GL_BLEND);   // force blending on
    GL11.glBlendFunc(770, 771);

    Renderer.retainTransforms(true);
    Renderer.drawRect(color, x, y, 16, 16);
    Renderer.retainTransforms(false);

    GlStateManager.func_179126_j(); // enableDepth
    GlStateManager.func_179145_e(); // enableLighting
    GlStateManager.func_179121_F(); // popMatrix
});

/*
function drawHighlights() {
    const query = searchText.trim().toLowerCase();
    if (!query) return;

    const container = Player.getContainer();
    if (!container) return;

    const totalSlots = container.getSize();
    const chestSlots = totalSlots - 36;
    const rows = chestSlots / 9;

    const guiWidth = 176;
    const guiHeight = 114 + rows * 18;
    const guiLeft = Math.floor((Renderer.screen.getWidth() - guiWidth) / 2);
    const guiTop = Math.floor((Renderer.screen.getHeight() - guiHeight) / 2);

    GlStateManager.func_179094_E(); // pushMatrix
    Renderer.retainTransforms(true);
    Renderer.translate(0, 0, 260);



//
    Renderer.drawRect(Renderer.color(255, 0, 0, 255), 50, 50, 40, 40); // test square
    if (Date.now() % 1000 < 20) {
        ChatLib.chat(`size=${totalSlots} rows=${rows} left=${guiLeft} top=${guiTop}`);
    }
//



    for (let i = 0; i < totalSlots; i++) {
        const col = i % 9;
        let slotX = guiLeft + 8 + col * 18;
        let slotY;

        if (i < chestSlots) {
            const row = Math.floor(i / 9);
            slotY = guiTop + 18 + row * 18;
        } else {
            const invIndex = i - chestSlots;
            const invRow = Math.floor(invIndex / 9);
            slotY = guiTop + 103 + (rows - 4) * 18 + invRow * 18 + (invRow === 3 ? 4 : 0);
        }

        const item = container.getStackInSlot(i);
        let isMatch = false;

        if (item) {
            const normQuery = query.normalize("NFKC"); // weird unicode thing
            const cleanName = String(item.getName()).removeFormatting().toLowerCase().normalize("NFKC");
            const cleanLore = Array.from(item.getLore())
                .map(line => String(line).removeFormatting().toLowerCase().normalize("NFKC"))
                .join("\n");

            isMatch = cleanName.includes(normQuery) || cleanLore.includes(normQuery);
        }

        if (isMatch) {
            // match draw rect
            Renderer.drawRect(Renderer.color(85, 255, 85, 130), slotX, slotY, 16, 16);
        } else {
            Renderer.drawRect(Renderer.color(0, 0, 0, 140), slotX, slotY, 16, 16);
        }
    }

    Renderer.retainTransforms(false);
    GlStateManager.func_179121_F(); // popMatrix
} */

// rendering the search bar, and functionality
register("postGuiRender", (mouseX, mouseY, gui) => {
    if (!(gui instanceof MCChestGui)) return;

    // const container = Player.getContainer();
    // const title = container.getName();
    drawGui(mouseX, mouseY);
})

// focus and unfocusing the search bar
register("guiMouseClick", (mX, mY, button, gui, event) => {
    if (!(gui instanceof MCChestGui)) return;
    isEverythingSelected = false;

    // ChatLib.chat(mX + " " + mY + " " + button);
    if (button !== 0) return; // left click only

    const isInside = (mX >= boxX && mX <= boxX + boxW && mY >= boxY && mY <= boxY + boxH);

    if (isInside) {
        isFocused = true;
        cancel(event);
    } else {
        isFocused = false;
    }
})

// search bar input
register("guiKey", (char, keyCode, gui, event) => {
    if (!(gui instanceof MCChestGui)) return;
    if (!isFocused) return;

    cancel(event); // prevents menu from being closed
    const isCtrlDown = Keyboard.isKeyDown(29) || Keyboard.isKeyDown(157);

    if (keyCode === 1 || keyCode === 28) { // esc or enter
        isFocused = false;
        isEverythingSelected = false;
    } else if (isCtrlDown) { // all ctrl + something commands
        if (keyCode === 30 && searchText.length > 0) { // ctrl a
            isEverythingSelected = true;
        } else if (keyCode === 46 && searchText.length > 0) { // ctrl c
            GuiScreen.func_146275_d(searchText);
        } else if (keyCode === 45 && searchText.length > 0) { // ctrl x
            GuiScreen.func_146275_d(searchText);
            searchText = "";
            isEverythingSelected = false;
        } else if (keyCode === 47) { // ctrl v
            const clip = String(GuiScreen.func_146277_j() || "").replace(/[\r\n]/g, "");
            searchText = isEverythingSelected ? clip : searchText + clip;
            isEverythingSelected = false;
        } else if (keyCode === 14) { // ctrl backspace
            searchText = isEverythingSelected ? "" : searchText.replace(/\S+\s*$/, "");
            isEverythingSelected = false;
        }
    } else if (keyCode === 14) { // backspace
        searchText = isEverythingSelected ? "" : searchText.slice(0, -1);
        isEverythingSelected = false;
    } else if (char) {
        const str = String(char);
        const code = str.charCodeAt(0);
        if (code >= 32 && code !== 127) {
            searchText = isEverythingSelected ? str : searchText + str;
            isEverythingSelected = false;
        }
    }
})

register("guiClosed", () => {
    isFocused = false;
})