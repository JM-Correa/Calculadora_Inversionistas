// Historial de escenarios (cada escenario es una tabla de resultados)
const escenarios = [];

function leerInputsBase() {
    const capital = parseFloat(document.getElementById("in_capital").value) || 0;
    const interes = parseFloat(document.getElementById("in_interes").value) || 0;
    const deposito = parseFloat(document.getElementById("in_deposito").value) || 0;
    const meses = parseInt(document.getElementById("in_meses").value) || 0;
    return { capital, interes, deposito, meses };
}

function calcularEscenario({ capital, interes, deposito, meses, montosAdicionales = {} }) {
    // montosAdicionales: {mes: monto, ...}
    const filas = [];
    let actual = capital;
    for (let m = 1; m <= meses; m++) {
        actual += deposito;
        if (montosAdicionales[m]) actual += montosAdicionales[m];
        const interesMes = (actual * (interes / 100)) / 12;
        actual += interesMes;
        filas.push({ mes: m, capital: parseFloat(actual.toFixed(2)), interes: parseFloat(interesMes.toFixed(2)) });
    }
    return filas;
}

function renderTabla(filas, titulo = '') {
    let html = `<div class="escenario"><h3>${titulo}</h3><table class="tabla-resultados"><thead><tr><th>Mes</th><th>Capital</th><th>Interés</th></tr></thead><tbody>`;
    filas.forEach(f => {
        html += `<tr><td>${f.mes}</td><td>${f.capital.toFixed(2)}</td><td>${f.interes.toFixed(2)}</td></tr>`;
    });
    html += `</tbody></table></div>`;
    return html;
}

function calcularBase() {
    const base = leerInputsBase();
    if (base.meses <= 0) {
        alert('Introduce un número de meses válido');
        return;
    }
    const filas = calcularEscenario(base);
    const titulo = `Base: capital ${base.capital}, depósito ${base.deposito}, interés ${base.interes}%`;
    escenarios.push({ titulo, filas });
    actualizarVista();
}

function parseMonthsInput(input) {
    // acepta '3' o '2,4' o '3-5'
    const res = new Set();
    input.split(',').map(s => s.trim()).forEach(part => {
        if (!part) return;
        if (part.includes('-')) {
            const [a, b] = part.split('-').map(x => parseInt(x, 10));
            if (!isNaN(a) && !isNaN(b)) {
                for (let i = Math.min(a,b); i <= Math.max(a,b); i++) res.add(i);
            }
        } else {
            const n = parseInt(part, 10);
            if (!isNaN(n)) res.add(n);
        }
    });
    return Array.from(res).sort((a,b)=>a-b);
}

function agregarMontosYComparar() {
    const base = leerInputsBase();
    if (base.meses <= 0) {
        alert('Primero ingresa los datos base y presiona Calcular base');
        return;
    }
    // leer monto y meses destino
    const montoRaw = document.getElementById('in_montoadd').value;
    const mesesRaw = document.getElementById('in_mesadd').value;
    if (!montoRaw || !mesesRaw) {
        alert('Introduce monto y mes(es) a agregar');
        return;
    }
    const monto = parseFloat(montoRaw);
    if (isNaN(monto)) {
        alert('Monto inválido');
        return;
    }
    const meses = parseMonthsInput(mesesRaw);
    if (meses.length === 0) {
        alert('Mes(es) inválido(s)');
        return;
    }

    // crear objeto montos por mes (puede aplicarse a múltiples meses)
    const montos = {};
    meses.forEach(m => { if (m >=1 && m <= base.meses) montos[m] = (montos[m] || 0) + monto; });

    // calcular escenario base (si aún no existe, crear uno temporal para comparar)
    const filasBase = calcularEscenario(base);
    const filasMod = calcularEscenario({ ...base, montosAdicionales: montos });

    const tituloBase = `Base (sin añadidos)`;
    const tituloMod = `Modificado: +${monto.toFixed(2)} en mes(es) ${meses.join(',')}`;

    escenarios.push({ titulo: tituloBase, filas: filasBase });
    escenarios.push({ titulo: tituloMod, filas: filasMod });
    actualizarVista();
}

function actualizarVista() {
    const cont = document.getElementById('contenedor_tablas');
    cont.innerHTML = '';
    escenarios.forEach((esc, idx) => {
        cont.innerHTML += renderTabla(esc.filas, `Escenario ${idx+1}: ${esc.titulo}`);
    });
}

// utilidad para limpiar historial si se desea (no expuesta en UI todavía)
function limpiarEscenarios() { escenarios.length = 0; document.getElementById('contenedor_tablas').innerHTML = ''; }
