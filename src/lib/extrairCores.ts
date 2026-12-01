export async function extrairCoresDaLogo(src: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const tam = 48;
        canvas.width = tam;
        canvas.height = tam;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(["#2563eb", "#0f766e", "#09090b"]);
        ctx.drawImage(img, 0, 0, tam, tam);
        const { data } = ctx.getImageData(0, 0, tam, tam);
        const baldes = new Map<string, { r: number; g: number; b: number; peso: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 140) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          // Ignora quase-branco e cinzas muito claros
          if (max > 240 && min > 225) continue;
          const sat = max === 0 ? 0 : (max - min) / max;
          const chave = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
          const peso = 1 + sat * 3;
          const atual = baldes.get(chave);
          if (atual) {
            atual.r += r * peso;
            atual.g += g * peso;
            atual.b += b * peso;
            atual.peso += peso;
          } else {
            baldes.set(chave, { r: r * peso, g: g * peso, b: b * peso, peso });
          }
        }

        const ordenados = [...baldes.values()]
          .sort((a, b) => b.peso - a.peso)
          .slice(0, 5)
          .map((c) => {
            const rr = Math.round(c.r / c.peso);
            const gg = Math.round(c.g / c.peso);
            const bb = Math.round(c.b / c.peso);
            return `#${[rr, gg, bb].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
          });

        resolve(ordenados.length > 0 ? ordenados : ["#2563eb", "#0f766e", "#4f46e5"]);
      } catch {
        resolve(["#2563eb", "#0f766e", "#4f46e5"]);
      }
    };
    img.onerror = () => resolve(["#2563eb", "#0f766e", "#4f46e5"]);
    img.src = src;
  });
}
