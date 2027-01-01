// WhatsApp Modal Mejorado
document.addEventListener('DOMContentLoaded', function() {
    const whatsappModalBtn = document.getElementById('whatsappBtn');
    const whatsappModal = document.getElementById('whatsappModal');
    const whatsappCloseModal = document.querySelector('.whatsapp-close-modal');
    const whatsappForm = document.getElementById('whatsappForm');
    const whatsappName = document.getElementById('whatsappName');
    const whatsappPhone = document.getElementById('whatsappPhone');
    const whatsappMessage = document.getElementById('whatsappMessage');
    const whatsappLocationText = document.getElementById('whatsappLocationText');
    const whatsappLocationStatus = document.getElementById('whatsappLocationStatus');
    const whatsappGetLocationBtn = document.getElementById('whatsappGetLocationBtn');
    const whatsappManualLocationBtn = document.getElementById('whatsappManualLocationBtn');
    const manualLocationInput = document.getElementById('manualLocationInput');
    const whatsappManualAddress = document.getElementById('whatsappManualAddress');
    const whatsappSaveManualLocation = document.getElementById('whatsappSaveManualLocation');
    const whatsappSendBtn = document.getElementById('whatsappSendBtn');
    const phoneValidation = document.getElementById('phoneValidation');
    const charCount = document.getElementById('charCount');
    const successMessage = document.getElementById('successMessage');

    const orderHeroBtn = document.getElementById('orderHeroBtn');
    const orderPizzaBtns = document.querySelectorAll('.order-pizza-btn');
    const specialPizzaBtn = document.getElementById('specialPizzaBtn');

    let userLocation = null;
    let isManualLocation = false;
    let manualAddress = '';
    const phoneNumber = '524427128200';
    const maxMessageLength = 500;

    function openWhatsappModal(presetMessage = '') {
        if (!whatsappModal) return;
        whatsappModal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        whatsappMessage.value = presetMessage;
        charCount.textContent = presetMessage.length;
        updateSendButton();

        setTimeout(() => {
            if (!userLocation && !isManualLocation) {
                getWhatsappLocation();
            }
        }, 500);

        setTimeout(() => {
            whatsappName.focus();
        }, 300);
    }

    whatsappMessage.addEventListener('input', function() {
        const length = this.value.length;
        charCount.textContent = length;

        if (length > maxMessageLength) {
            this.value = this.value.substring(0, maxMessageLength);
            charCount.textContent = maxMessageLength;
        }
        updateSendButton();
    });

    function validateMexicanPhone(phone) {
        const cleaned = phone.replace(/[\s\-()]/g, '');
        const patterns = [
            /^\d{10}$/,
            /^\+52\d{10}$/,
            /^52\d{10}$/,
            /^521\d{10}$/
        ];
        return patterns.some(pattern => pattern.test(cleaned));
    }

    whatsappPhone.addEventListener('input', function() {
        const phone = this.value;
        const isValid = validateMexicanPhone(phone);

        if (!phone) {
            phoneValidation.textContent = '';
            phoneValidation.className = 'validation-message';
        } else if (isValid) {
            phoneValidation.textContent = '✓ Teléfono válido';
            phoneValidation.className = 'validation-message validation-success';
        } else {
            phoneValidation.textContent = '✗ Formato no válido. Use 10 dígitos, +52, 52 o 521 + 10 dígitos';
            phoneValidation.className = 'validation-message validation-error';
        }
        updateSendButton();
    });

    function getWhatsappLocation() {
        whatsappLocationText.textContent = 'Obteniendo ubicación...';
        whatsappLocationStatus.classList.remove('location-success', 'location-error');

        if (!navigator.geolocation) {
            showLocationError('Geolocalización no soportada por tu navegador');
            return;
        }

        const loadingIndicator = document.createElement('div');
        loadingIndicator.className = 'location-loading';
        whatsappLocationStatus.appendChild(loadingIndicator);

        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                userLocation = { lat, lng };
                isManualLocation = false;
                getAddressFromCoordinates(lat, lng);

                const loading = whatsappLocationStatus.querySelector('.location-loading');
                if (loading) loading.remove();
            },
            function(error) {
                let errorMessage = 'No se pudo obtener la ubicación automática';
                if (error.code === error.PERMISSION_DENIED) {
                    errorMessage = 'Permiso de ubicación denegado. Usa la opción manual.';
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    errorMessage = 'Información de ubicación no disponible. Usa la opción manual.';
                } else if (error.code === error.TIMEOUT) {
                    errorMessage = 'Tiempo de espera agotado. Usa la opción manual.';
                }
                showLocationError(errorMessage);

                const loading = whatsappLocationStatus.querySelector('.location-loading');
                if (loading) loading.remove();
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
    }

    function getAddressFromCoordinates(lat, lng) {
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=es`)
            .then(response => response.json())
            .then(data => {
                let formattedAddress = '';
                if (data && data.address) {
                    const addr = data.address;
                    let street = addr.road || '';
                    if (street && !/^(calle|avenida|av\.|av |blvd)/i.test(street)) {
                        street = 'Calle ' + street;
                    }
                    if (addr.house_number) street += ` #${addr.house_number}`;
                    if (addr.suburb || addr.neighbourhood) {
                        street = street ? `${street}, ${addr.suburb || addr.neighbourhood}` : (addr.suburb || addr.neighbourhood);
                    }
                    const city = addr.city || addr.town || addr.village || '';
                    const state = addr.state || '';
                    formattedAddress = city && !street.includes(city) ? (street ? `${street}, ${city}` : city) : street;
                    if (state && !formattedAddress.includes(state)) {
                        formattedAddress = formattedAddress ? `${formattedAddress}, ${state}` : state;
                    }
                }
                if (!formattedAddress || formattedAddress.length < 10) {
                    formattedAddress = data && data.display_name
                        ? data.display_name.split(',').slice(0, 3).join(', ').trim()
                        : `Coordenadas: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                }
                showLocationSuccess(formattedAddress);
            })
            .catch(() => {
                showLocationSuccess(`Ubicación: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            });
    }

    function showLocationSuccess(address) {
        whatsappLocationText.textContent = `📍 ${address}`;
        whatsappLocationStatus.classList.add('location-success');
        updateSendButton();
    }

    function showLocationError(message) {
        whatsappLocationText.textContent = `❌ ${message}`;
        whatsappLocationStatus.classList.add('location-error');
        updateSendButton();
    }

    if (whatsappModalBtn) whatsappModalBtn.addEventListener('click', () => openWhatsappModal(''));
    if (orderHeroBtn) orderHeroBtn.addEventListener('click', () => openWhatsappModal(''));

    orderPizzaBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const pizzaName = this.getAttribute('data-pizza');
            const pizzaPrice = this.getAttribute('data-price');
            const pizzaDesc = this.getAttribute('data-description');
            const orderMessage =
                `Quiero ordenar:\n🍕 ${pizzaName} - $${pizzaPrice}\nDescripción: ${pizzaDesc}\n\n` +
                `Por favor, díganme el tiempo de entrega y el costo de envío.`;
            openWhatsappModal(orderMessage);
        });
    });

    if (specialPizzaBtn) {
        specialPizzaBtn.addEventListener('click', function() {
            const pizzaName = this.getAttribute('data-pizza');
            const pizzaPrice = this.getAttribute('data-price');
            const pizzaDesc = this.getAttribute('data-description');
            const orderMessage =
                `¡Quiero ordenar la ESPECIALIDAD DE LA CASA! 🍕\n\n🔸 ${pizzaName} - $${pizzaPrice}\n` +
                `🔸 ${pizzaDesc}\n\n¿Cuál es el tiempo de preparación y entrega para esta especialidad?`;
            openWhatsappModal(orderMessage);
        });
    }

    function closeWhatsappModal() {
        whatsappModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        resetWhatsappForm();
    }

    if (whatsappCloseModal) whatsappCloseModal.addEventListener('click', closeWhatsappModal);

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && whatsappModal.style.display === 'block') {
            closeWhatsappModal();
        }
    });

    window.addEventListener('click', function(event) {
        if (event.target === whatsappModal) closeWhatsappModal();
    });

    whatsappGetLocationBtn.addEventListener('click', function() {
        getWhatsappLocation();
        manualLocationInput.classList.remove('active');
        isManualLocation = false;
    });

    whatsappManualLocationBtn.addEventListener('click', function() {
        manualLocationInput.classList.add('active');
        isManualLocation = true;
        updateSendButton();
    });

    whatsappSaveManualLocation.addEventListener('click', function() {
        const address = whatsappManualAddress.value.trim();
        if (address.length < 10) {
            alert('Por favor, escribe una dirección más detallada (mínimo 10 caracteres)');
            return;
        }
        manualAddress = address;
        whatsappLocationText.textContent = `📍 ${address}`;
        whatsappLocationStatus.classList.add('location-success');
        manualLocationInput.classList.remove('active');
        updateSendButton();
    });

    function updateSendButton() {
        const nameValid = whatsappName.value.trim().length >= 2;
        const phoneValid = validateMexicanPhone(whatsappPhone.value);
        const messageValid = whatsappMessage.value.trim().length >= 5;
        const hasLocation = (userLocation || (isManualLocation && manualAddress)) &&
            whatsappLocationStatus.classList.contains('location-success');
        whatsappSendBtn.disabled = !(nameValid && phoneValid && messageValid && hasLocation);
    }

    whatsappName.addEventListener('input', updateSendButton);

    whatsappForm.addEventListener('submit', function(e) {
        e.preventDefault();
        if (!whatsappSendBtn.disabled) sendWhatsAppMessage();
    });

    function sendWhatsAppMessage() {
        const name = whatsappName.value.trim();
        const phone = whatsappPhone.value.trim();
        const message = whatsappMessage.value.trim();
        let location = '';
        let mapsUrl = '';

        if (isManualLocation && manualAddress) {
            location = manualAddress;
            mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
        } else if (userLocation) {
            location = whatsappLocationText.textContent.replace('📍 ', '');
            mapsUrl = `https://www.google.com/maps?q=${userLocation.lat},${userLocation.lng}`;
        }

        const text =
            `*Güero´s Pizza - Nuevo Pedido Online*\n\n` +
            `*CLIENTE:* ${name}\n*TELÉFONO DEL CLIENTE:* ${phone}\n\n` +
            `*PEDIDO SOLICITADO:*\n${message}\n\n` +
            `*UBICACIÓN DE ENTREGA:*\n${location}\n\n` +
            `*ENLACE GOOGLE MAPS:*\n${mapsUrl}\n\n` +
            `*HORA DEL PEDIDO:* ${new Date().toLocaleString('es-MX')}\n\n` +
            `Pedido generado desde la web de Güero´s Pizza`;

        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;
        successMessage.classList.add('show');

        setTimeout(() => {
            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
            setTimeout(() => {
                closeWhatsappModal();
                successMessage.classList.remove('show');
            }, 1500);
        }, 800);
    }

    function resetWhatsappForm() {
        whatsappForm.reset();
        whatsappLocationText.textContent = 'Haz clic en "Obtener Ubicación" o escribe tu dirección';
        whatsappLocationStatus.className = 'location-status';
        manualLocationInput.classList.remove('active');
        whatsappManualAddress.value = '';
        userLocation = null;
        isManualLocation = false;
        manualAddress = '';
        phoneValidation.textContent = '';
        phoneValidation.className = 'validation-message';
        charCount.textContent = '0';
        updateSendButton();
    }
});

// Carrusel
document.addEventListener('DOMContentLoaded', () => {
    const track = document.querySelector('.carousel-track');
    if (!track) return;

    const slides = Array.from(track.children);
    const nextButton = document.querySelector('.carousel-btn.next');
    const prevButton = document.querySelector('.carousel-btn.prev');
    const indicators = Array.from(document.querySelectorAll('.carousel-indicator'));
    let currentIndex = 0;

    function updateCarousel(index) {
        const slideWidth = slides[0].getBoundingClientRect().width;
        track.style.transform = `translateX(-${slideWidth * index}px)`;
        indicators.forEach(btn => btn.classList.remove('active'));
        if (indicators[index]) indicators[index].classList.add('active');
        currentIndex = index;
    }

    if (nextButton) nextButton.addEventListener('click', () => updateCarousel((currentIndex + 1) % slides.length));
    if (prevButton) prevButton.addEventListener('click', () => updateCarousel((currentIndex - 1 + slides.length) % slides.length));
    indicators.forEach(indicator => {
        indicator.addEventListener('click', () => updateCarousel(parseInt(indicator.getAttribute('data-index'), 10)));
    });

    setInterval(() => updateCarousel((currentIndex + 1) % slides.length), 5000);
    updateCarousel(0);
});
