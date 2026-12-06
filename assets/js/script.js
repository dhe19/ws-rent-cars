'use strict';

const cars = [
  { id: 'serie-3', name: 'BMW Serie 3', category: 'Sedán', seats: 5, bags: 2, rate: 1850, image: 'car-2.jpg', copy: 'Una cabina baja y envolvente para tomar la ruta larga.' },
  { id: 'rav4', name: 'Toyota RAV4', category: 'SUV', seats: 5, bags: 3, rate: 1450, image: 'car-1.jpg', copy: 'Asientos altos y una cajuela amplia para el equipaje de fin de semana.' },
  { id: 'swift', name: 'Suzuki Swift Sport', category: 'Compacto', seats: 5, bags: 1, rate: 780, image: 'swift.webp', copy: 'Carrocería corta y cinco puertas para moverte de barrio en barrio.' },
  { id: 'mx5', name: 'Mazda MX-5 RF', category: 'Deportivo', seats: 2, bags: 1, rate: 1750, image: 'mx5.webp', copy: 'Un biplaza de techo retráctil para salir en pareja y viajar ligero.' },
  { id: 't-cross', name: 'Volkswagen T-Cross', category: 'SUV', seats: 5, bags: 2, rate: 1100, image: 'car-3.jpg', copy: 'Altura de SUV y dimensiones compactas para alternar ciudad y carretera.' },
  { id: 'mini', name: 'MINI Cooper S', category: 'Compacto', seats: 4, bags: 1, rate: 1250, image: 'mini.webp', copy: 'Tres puertas, voladizos cortos y una silueta reconocible entre el tráfico.' },
  { id: 'escalade', name: 'Cadillac Escalade', category: 'SUV', seats: 7, bags: 3, rate: 2950, image: 'car-4.jpg', copy: 'Tres filas de asientos para reunir al grupo en una sola cabina.' },
  { id: 'xc40', name: 'Volvo XC40', category: 'SUV', seats: 5, bags: 3, rate: 1950, image: 'xc40.webp', copy: 'Un interior despejado con espacio para maletas y objetos de uso diario.' },
  { id: 'i8', name: 'BMW i8', category: 'Deportivo', seats: 4, bags: 1, rate: 4200, image: 'hero-banner.jpg', copy: 'Una silueta de gran turismo con plazas traseras compactas y equipaje ligero.' },
];

const routes = {
  valle: { name: 'Valle de Bravo', state: 'Estado de México', days: 3, car: 'rav4', image: 'valle.webp', alt: 'Vista de Valle de Bravo desde el lago.', title: 'Entre bosque y embarcadero.', copy: 'Un fin de semana pausado entre la plaza, la orilla del lago y los caminos de Avándaro. La RAV4 deja espacio para una maleta por pareja y equipo de paseo.', stops: ['Camina por la plaza principal.', 'Dedica una tarde al embarcadero.', 'Cierra el recorrido en Avándaro.'] },
  tepoztlan: { name: 'Tepoztlán', state: 'Morelos', days: 2, car: 'swift', image: 'tepoztlan.webp', alt: 'Iglesia del antiguo convento de Tepoztlán.', title: 'Un mercado bajo la sierra.', copy: 'Deja las maletas en el alojamiento y recorre el centro a pie. El Swift facilita las maniobras en una salida corta, con espacio para lo esencial.', stops: ['Empieza en el centro de Tepoztlán.', 'Recorre el mercado y la plaza.', 'Observa el perfil de los cerros desde el pueblo.'] },
  cholula: { name: 'Cholula', state: 'Puebla', days: 2, car: 'serie-3', image: 'cholula.webp', alt: 'El santuario de los Remedios en Cholula con el Popocatépetl al fondo.', title: 'La ciudad de los volcanes.', copy: 'Una escapada de plazas, fachadas de color y miradores. El Serie 3 acompaña el tramo de carretera antes de recorrer San Pedro y San Andrés a pie.', stops: ['Pasea por la plaza de la Concordia.', 'Visita el entorno de la Gran Pirámide.', 'Termina la tarde en San Andrés Cholula.'] },
};

const el = id => document.getElementById(id);
const findCar = id => cars.find(car => car.id === id);
const money = value => '$' + value.toLocaleString('es-MX');
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const compareKey = 'velaria:comparador:v1';
let selected = [];
try {
  const stored = JSON.parse(localStorage.getItem(compareKey));
  if (Array.isArray(stored)) selected = [...new Set(stored.filter(id => findCar(id)))].slice(0, 3);
} catch { /* Comparison also works when storage is unavailable. */ }
let activeRoute = 'valle';
let quoteRoute = '';

function renderCars() {
  const query = normalize(el('search').value);
  const category = el('category').value;
  const budget = Number(el('budget').value);
  const matches = cars.filter(car =>
    normalize(car.name).includes(query) && (!category || car.category === category) && (!budget || car.rate <= budget)
  );
  el('result-count').textContent = matches.length + (matches.length === 1 ? ' modelo' : ' modelos') + ' de ' + cars.length;
  el('empty').hidden = matches.length > 0;
  el('cars').innerHTML = matches.map(car => `
    <article class="car">
      <div class="photo"><img src="./assets/images/${car.image}" alt="${car.name}" width="600" height="364" loading="lazy"></div>
      <p class="carType">${car.category} · ${car.seats} plazas</p>
      <h3>${car.name}</h3><p class="carCopy">${car.copy}</p>
      <div class="carFoot">
        <span class="price">${money(car.rate)} <small>/ día</small></span>
        <div class="actions">
          <button type="button" class="comparePick" data-compare="${car.id}" aria-label="Comparar ${car.name}" aria-pressed="${selected.includes(car.id)}">${selected.includes(car.id) ? 'Añadido' : 'Comparar'}</button>
          <a class="textBtn" href="#cotizador" data-quote="${car.id}" aria-label="Cotizar ${car.name}">Cotizar</a>
        </div>
      </div>
    </article>`).join('');
}

function comparisonBody() {
  const models = selected.map(findCar);
  if (!models.length) {
    el('compare-body').innerHTML = '<p>Selecciona hasta tres autos con el botón “Comparar” de cada ficha.</p>';
    return;
  }
  const fields = [
    ['Tarifa diaria', car => money(car.rate)],
    ['Carrocería', car => car.category],
    ['Plazas', car => car.seats],
    ['Maletas de cabina¹', car => car.bags],
  ];
  const columns = models.map(car => `<th scope="col"><img src="./assets/images/${car.image}" alt="">${car.name}</th>`).join('');
  const rows = fields.map(([label, getValue]) => `<tr><th scope="row">${label}</th>${models.map(car => '<td>' + getValue(car) + '</td>').join('')}</tr>`).join('');
  const remove = models.map(car => `<td><button type="button" class="textBtn" data-remove="${car.id}" aria-label="Quitar ${car.name}">Quitar</button></td>`).join('');
  el('compare-body').innerHTML = `<table><thead><tr><th scope="col">Modelo</th>${columns}</tr></thead><tbody>${rows}<tr><th scope="row">Selección</th>${remove}</tr></tbody></table><p>¹ Capacidad orientativa con las plazas en uso. Tarifas de muestra en MXN.</p>`;
}

function toggleCompare(id) {
  if (selected.includes(id)) selected = selected.filter(value => value !== id);
  else if (selected.length < 3) selected.push(id);
  else {
    comparisonBody();
    el('compare-body').insertAdjacentHTML('afterbegin', '<p role="status">Ya elegiste tres modelos. Quita uno para añadir otro.</p>');
    el('compare').showModal();
    return;
  }
  try { localStorage.setItem(compareKey, JSON.stringify(selected)); } catch { /* Keep the current selection in memory. */ }
  el('compare-count').textContent = selected.length;
  el('compare-notice').textContent = selected.length + ' de 3 modelos en el comparador.';
  const button = document.querySelector('[data-compare="' + id + '"]');
  if (button) {
    button.setAttribute('aria-pressed', String(selected.includes(id)));
    button.textContent = selected.includes(id) ? 'Añadido' : 'Comparar';
  }
  if (el('compare').open) {
    comparisonBody();
    (el('compare-body').querySelector('[data-remove]') || el('compare').querySelector('button')).focus();
  }
}

function renderRoute() {
  const route = routes[activeRoute];
  document.querySelectorAll('[data-route]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.route === activeRoute)));
  el('route-panel').innerHTML = `
    <figure class="routePhoto"><img src="./assets/images/${route.image}" width="960" height="640" alt="${route.alt}" loading="lazy"></figure>
    <div class="routeCopy"><p class="routeLine">${route.state} · ${route.days} días</p><h3>${route.title}</h3>
      <p>${route.copy}</p><ol>${route.stops.map(stop => '<li>' + stop + '</li>').join('')}</ol>
      <a class="action" href="#cotizador" data-route-quote>Cotizar esta ruta</a>
    </div>`;
}

function renderQuote() {
  const car = findCar(el('model').value);
  const days = Number(el('days').value);
  const daysLabel = days + (days === 1 ? ' día' : ' días');
  const seat = el('child-seat').checked;
  const rack = el('rack').checked;
  const accessories = days * ((seat ? 90 : 0) + (rack ? 140 : 0));
  const base = days * car.rate;
  const total = base + accessories;
  el('day-count').textContent = daysLabel;
  el('quote-name').textContent = car.name;
  el('route-note').hidden = !quoteRoute;
  el('route-note').textContent = quoteRoute ? 'Ruta elegida · ' + quoteRoute : '';
  el('base-line').textContent = daysLabel + ' × ' + money(car.rate);
  el('base-sum').textContent = money(base);
  el('extra-sum').textContent = money(accessories);
  el('total').textContent = money(total) + ' MXN';
  const lines = ['Velaria Motor Club', 'Cotización de muestra · Ciudad de México', '', car.name];
  if (quoteRoute) lines.push('Destino: ' + quoteRoute);
  lines.push(daysLabel + ' × ' + money(car.rate) + ' = ' + money(base) + ' MXN');
  if (seat) lines.push('Asiento infantil: ' + money(90 * days) + ' MXN');
  if (rack) lines.push('Portaequipaje: ' + money(140 * days) + ' MXN');
  lines.push('Total estimado: ' + money(total) + ' MXN', '', 'Simulación de portafolio. Esta cotización no constituye una reserva.');
  el('download').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
  el('download').download = 'velaria-' + car.id + '-' + days + 'd.txt';
}

el('filters').addEventListener('input', renderCars);
el('filters').addEventListener('submit', event => event.preventDefault());
el('filters').addEventListener('reset', () => requestAnimationFrame(renderCars));
el('clear-empty').addEventListener('click', () => { el('filters').reset(); el('search').focus(); });
el('cars').addEventListener('click', event => {
  const button = event.target.closest('[data-compare]');
  const link = event.target.closest('[data-quote]');
  if (button) toggleCompare(button.dataset.compare);
  if (link) {
    el('model').value = link.dataset.quote;
    quoteRoute = '';
    renderQuote();
  }
});
el('show-compare').addEventListener('click', () => { comparisonBody(); el('compare').showModal(); });
el('compare-body').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (button) toggleCompare(button.dataset.remove);
});
document.querySelectorAll('[data-route]').forEach(button => {
  button.addEventListener('click', () => { activeRoute = button.dataset.route; renderRoute(); });
});
el('route-panel').addEventListener('click', event => {
  if (!event.target.closest('[data-route-quote]')) return;
  const route = routes[activeRoute];
  quoteRoute = route.name;
  el('days').value = route.days;
  el('model').value = route.car;
  renderQuote();
});
el('credits-open').addEventListener('click', () => el('credits').showModal());
el('model').innerHTML = cars.map(car => `<option value="${car.id}">${car.name} · ${money(car.rate)} / día</option>`).join('');
el('cotizador').addEventListener('input', renderQuote);
el('compare-count').textContent = selected.length;
renderCars();
renderQuote();
renderRoute();
