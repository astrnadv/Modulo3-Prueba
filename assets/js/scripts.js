const urlBase = "https://mindicador.cl/api";
let chart;

async function obtenerIndicadores() {
    try {
        const res = await fetch(urlBase);
        if (!res.ok) throw new Error("Error al conectar con la API");
        return await res.json();

    } catch (error) {
        console.log("❌ Error API online, usando JSON offline...");
        const offline = await fetch("mindicador.json");
        return await offline.json();
    }
}

async function obtenerValorMoneda(moneda) {
    try {
        let url;

        if (moneda === "dolar") {
            url = `${urlBase}/dolar`;
        } else if (moneda === "euro") {
            url = `${urlBase}/euro`;
        } else {
            throw new Error("Moneda no válida");
        }

        const res = await fetch(url);
        if (!res.ok) throw new Error("Error al obtener valor de la moneda");

        const data = await res.json();
        return data.serie[0].valor;

    } catch (e) {
        console.log("❌ Error valor online, usando JSON offline…");

        const offline = await fetch("mindicador.json");
        const dataOff = await offline.json();

        return dataOff[moneda].valor;
    }
}

async function obtenerHistorial(moneda) {
    try {
        const url = `${urlBase}/${moneda}`;
        const res = await fetch(url);

        if (!res.ok) throw new Error("No se pudo obtener historial");

        const data = await res.json();
        return data.serie.slice(0, 10);

    } catch (e) {
        console.log("❌ Error historial, no se puede mostrar gráfico.");
        return [];
    }
}

function renderizarGrafico(serie) {
    const ctx = document.getElementById("grafico");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: serie.map(s => s.fecha.slice(0, 10)),
            datasets: [{
                label: "Valor últimos 10 días",
                data: serie.map(s => s.valor),
                borderWidth: 2
            }]
        }
    });
}

document.getElementById("btnConvertir").addEventListener("click", async () => {
    const monto = document.getElementById("montoCLP").value;
    const moneda = document.getElementById("moneda").value;
    const resultado = document.getElementById("resultado");
    const error = document.getElementById("error");

    resultado.textContent = "";
    error.textContent = "";

    if (!monto || !moneda) {
        error.textContent = "Debe ingresar un monto y seleccionar moneda.";
        return;
    }

    try {
        const valorMoneda = await obtenerValorMoneda(moneda);

        const conversion = (monto / valorMoneda).toFixed(2);
        resultado.textContent = `Resultado: ${conversion} ${moneda.toUpperCase()}`;

        const historial = await obtenerHistorial(moneda);
        renderizarGrafico(historial);

    } catch (e) {
        error.textContent = "Error realizando la conversión.";
        console.log(e);
    }
});
