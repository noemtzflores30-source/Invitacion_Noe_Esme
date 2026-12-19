'use client'

import { useState } from 'react'
import ImageUploader from './ImageUploader'
import AudioUploader from './AudioUploader'

interface ItineraryItem {
  time: string
  event: string
  note?: string
  imageUrl?: string
}

interface ProhibitedColor {
  name: string
  hex: string
}

interface Config {
  eventDate: string
  venueName: string
  venueAddress: string
  venueMapUrl: string
  venueLat: string
  venueLng: string
  ceremonyTime: string
  receptionTime: string
  itinerary: ItineraryItem[]
  primaryDeadline?: string | null
  secondaryDeadline?: string | null
  coverImageUrl: string
  galleryImages: string[]
  venuePhotoUrl: string
  galleryImagesV2: string[]
  dressCode: string
  additionalInfo: string
  blessingText: string
  monogramImageUrl: string
  brideFatherName: string
  brideMotherName: string
  groomFatherName: string
  groomMotherName: string
  dressCodeDetail: string
  prohibitedColors: ProhibitedColor[]
  giftMessage: string
  noticeTitle: string
  noticeText: string
  noticeTextAdults: string
  deadlineInvalidationMessage: string
  godparentsText: string
  formalInviteText: string
  adultsOnlyText: string
  giftTableUrl: string
  bankAccountInfo: string
  sharedAlbumUrl: string
  countdownQuoteText: string
  useV1Design: boolean
  backgroundMusicUrl: string
  guestMessageTemplate: string
}

export default function SettingsClient({ initialConfig }: { initialConfig: Config | null }) {
  const [config, setConfig] = useState<Config>(initialConfig || {
    eventDate: '2027-01-30',
    venueName: '',
    venueAddress: '',
    venueMapUrl: '',
    venueLat: '',
    venueLng: '',
    ceremonyTime: '16:00',
    receptionTime: '19:00',
    itinerary: [],
    primaryDeadline: '',
    secondaryDeadline: '',
    coverImageUrl: '',
    galleryImages: [],
    venuePhotoUrl: '',
    galleryImagesV2: [],
    dressCode: 'Formal',
    additionalInfo: '',
    blessingText: '',
    monogramImageUrl: '',
    brideFatherName: '',
    brideMotherName: '',
    groomFatherName: '',
    groomMotherName: '',
    dressCodeDetail: '',
    prohibitedColors: [],
    giftMessage: '',
    noticeTitle: '',
    noticeText: '',
    noticeTextAdults: '',
    deadlineInvalidationMessage: '',
    godparentsText: '',
    formalInviteText: '',
    adultsOnlyText: '',
    giftTableUrl: '',
    bankAccountInfo: '',
    sharedAlbumUrl: '',
    countdownQuoteText: '',
    useV1Design: false,
    backgroundMusicUrl: '',
    guestMessageTemplate: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [newGalleryUrl, setNewGalleryUrl] = useState('')
  const [newGalleryUrlV2, setNewGalleryUrlV2] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  function updateField<K extends keyof Config>(key: K, value: Config[K]) {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  function updateItinerary(i: number, field: keyof ItineraryItem, value: string) {
    setConfig(prev => ({
      ...prev,
      itinerary: prev.itinerary.map((item, idx) => idx === i ? { ...item, [field]: value } : item),
    }))
  }

  function addItineraryItem() {
    setConfig(prev => ({ ...prev, itinerary: [...prev.itinerary, { time: '', event: '', note: '' }] }))
  }

  function removeItineraryItem(i: number) {
    setConfig(prev => ({ ...prev, itinerary: prev.itinerary.filter((_, idx) => idx !== i) }))
  }

  function moveItineraryItem(from: number, to: number) {
    setConfig(prev => {
      if (to < 0 || to >= prev.itinerary.length) return prev
      const next = [...prev.itinerary]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return { ...prev, itinerary: next }
    })
  }

  function addGalleryImage() {
    if (!newGalleryUrl.trim()) return
    setConfig(prev => ({ ...prev, galleryImages: [...prev.galleryImages, newGalleryUrl.trim()] }))
    setNewGalleryUrl('')
  }

  function removeGalleryImage(i: number) {
    setConfig(prev => ({ ...prev, galleryImages: prev.galleryImages.filter((_, idx) => idx !== i) }))
  }

  function addGalleryImageV2() {
    if (!newGalleryUrlV2.trim()) return
    setConfig(prev => ({ ...prev, galleryImagesV2: [...prev.galleryImagesV2, newGalleryUrlV2.trim()] }))
    setNewGalleryUrlV2('')
  }

  function removeGalleryImageV2(i: number) {
    setConfig(prev => ({ ...prev, galleryImagesV2: prev.galleryImagesV2.filter((_, idx) => idx !== i) }))
  }

  function updateProhibitedColor(i: number, field: keyof ProhibitedColor, value: string) {
    setConfig(prev => ({
      ...prev,
      prohibitedColors: prev.prohibitedColors.map((c, idx) => idx === i ? { ...c, [field]: value } : c),
    }))
  }

  function addProhibitedColor() {
    setConfig(prev => ({ ...prev, prohibitedColors: [...prev.prohibitedColors, { name: '', hex: '#ffffff' }] }))
  }

  function removeProhibitedColor(i: number) {
    setConfig(prev => ({ ...prev, prohibitedColors: prev.prohibitedColors.filter((_, idx) => idx !== i) }))
  }

  async function handleSave() {
    setLoading(true)
    setSuccess(false)
    setError('')

    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    })

    if (res.ok) {
      setSuccess(true)
    } else {
      setError('Error al guardar la configuración')
    }
    setLoading(false)
  }

  const inputClass = "w-full px-4 py-2.5 rounded-lg text-sm outline-none"
  const inputStyle = { background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }
  const labelStyle = { color: 'var(--brown-mid)' }

  return (
    <div className="space-y-6">
      {/* Diseño de la invitación */}
      <section className="bg-white rounded-2xl p-6 space-y-4" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Diseño de la invitación</h2>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={config.useV1Design}
            onChange={e => updateField('useV1Design', e.target.checked)}
            className="w-5 h-5 rounded cursor-pointer"
          />
          <span className="text-sm font-medium" style={labelStyle}>Usar el diseño clásico (v1) como vista predeterminada</span>
        </label>
        <p className="text-xs" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
          Apagado: todos los invitados (link con y sin UUID) ven el diseño nuevo. Encendido: regresan a ver el diseño
          clásico. Las vistas fijas <code>/invite/v1</code> y <code>/invite/v2</code> siguen disponibles para previsualizar cualquiera de las dos sin importar este interruptor.
        </p>
      </section>

      {/* Event info */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Información del evento</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Fecha del evento</label>
            <input type="date" value={config.eventDate} onChange={e => updateField('eventDate', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Código de vestimenta (título)</label>
            <input type="text" value={config.dressCode} onChange={e => updateField('dressCode', e.target.value)} className={inputClass} style={inputStyle} placeholder="Etiqueta rigurosa" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Hora de ceremonia</label>
            <input type="time" value={config.ceremonyTime} onChange={e => updateField('ceremonyTime', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Hora de recepción</label>
            <input type="time" value={config.receptionTime} onChange={e => updateField('receptionTime', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Nombre del lugar</label>
          <input type="text" value={config.venueName} onChange={e => updateField('venueName', e.target.value)} className={inputClass} style={inputStyle} placeholder="Jardines del Bosque" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Dirección</label>
          <input type="text" value={config.venueAddress} onChange={e => updateField('venueAddress', e.target.value)} className={inputClass} style={inputStyle} placeholder="Av. del Bosque 1234..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Link de Google Maps (botón &quot;Cómo llegar&quot;)</label>
          <input type="url" value={config.venueMapUrl} onChange={e => updateField('venueMapUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="https://maps.google.com/..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Coordenadas del lugar (para el pin del mapa)</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" value={config.venueLat} onChange={e => updateField('venueLat', e.target.value)} className={inputClass} style={inputStyle} placeholder="Latitud, ej. 18.8994602" />
            <input type="text" value={config.venueLng} onChange={e => updateField('venueLng', e.target.value)} className={inputClass} style={inputStyle} placeholder="Longitud, ej. -99.2137462" />
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            En Google Maps, haz click derecho exacto sobre el lugar y copia las coordenadas que aparecen arriba del menú. Así el mapa de la invitación marca el punto exacto en vez de una búsqueda aproximada.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Información adicional</label>
          <textarea value={config.additionalInfo} onChange={e => updateField('additionalInfo', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Estacionamiento, notas, etc." />
        </div>
      </section>

      {/* Blessing / story */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Nuestra historia</h2>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Frase de bendición</label>
          <textarea value={config.blessingText} onChange={e => updateField('blessingText', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Con la bendición de Dios y de nuestras familias..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Logo / sello (opcional)</label>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <ImageUploader
              label="Subir sello"
              transform="f_auto,q_auto,w_600,c_limit"
              onUploaded={url => updateField('monogramImageUrl', url)}
            />
            {config.monogramImageUrl && (
              <img src={config.monogramImageUrl} alt="Sello" className="rounded-lg h-16 object-contain" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
            )}
          </div>
          <input type="url" value={config.monogramImageUrl} onChange={e => updateField('monogramImageUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="o pega una URL directamente..." />
        </div>
      </section>

      {/* Parents */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Padres de los novios</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Padre de la novia</label>
            <input type="text" value={config.brideFatherName} onChange={e => updateField('brideFatherName', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Madre de la novia</label>
            <input type="text" value={config.brideMotherName} onChange={e => updateField('brideMotherName', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Padre del novio</label>
            <input type="text" value={config.groomFatherName} onChange={e => updateField('groomFatherName', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Madre del novio</label>
            <input type="text" value={config.groomMotherName} onChange={e => updateField('groomMotherName', e.target.value)} className={inputClass} style={inputStyle} />
          </div>
        </div>
      </section>

      {/* Deadlines */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Fechas límite de respuesta</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Fecha límite principal</label>
            <input
              type="date"
              value={config.primaryDeadline || ''}
              onChange={e => updateField('primaryDeadline', e.target.value)}
              className={inputClass}
              style={inputStyle}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>Para la mayoría de los invitados</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Fecha límite secundaria</label>
            <input
              type="date"
              value={config.secondaryDeadline || ''}
              onChange={e => updateField('secondaryDeadline', e.target.value)}
              className={inputClass}
              style={inputStyle}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>Para segunda ronda o fecha más cercana</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Mensaje de invalidación por falta de respuesta</label>
          <textarea
            value={config.deadlineInvalidationMessage}
            onChange={e => updateField('deadlineInvalidationMessage', e.target.value)}
            rows={3}
            className={inputClass + ' resize-none'}
            style={inputStyle}
            placeholder="Si no recibimos su confirmación antes de esta fecha..."
          />
          <p className="text-xs mt-1.5" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Se muestra en la invitación junto a la fecha límite, para dejar claro que no responder a tiempo invalida el lugar reservado.
          </p>
        </div>
      </section>

      {/* Itinerary */}
      <section className="bg-white rounded-2xl p-6 space-y-4" style={{ border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Itinerario</h2>
          <button onClick={addItineraryItem} className="text-sm font-medium hover:opacity-80 transition-opacity" style={{ color: 'var(--gold-dark)' }}>
            + Agregar
          </button>
        </div>
        {config.itinerary.length === 0 && (
          <p className="text-sm text-center py-4" style={{ color: 'var(--brown-mid)' }}>Sin itinerario</p>
        )}
        {config.itinerary.map((item, i) => (
          <div
            key={i}
            draggable
            onDragStart={() => setDragIndex(i)}
            onDragOver={e => { e.preventDefault(); if (dragOverIndex !== i) setDragOverIndex(i) }}
            onDragLeave={() => setDragOverIndex(prev => (prev === i ? null : prev))}
            onDrop={e => {
              e.preventDefault()
              if (dragIndex !== null && dragIndex !== i) moveItineraryItem(dragIndex, i)
              setDragIndex(null)
              setDragOverIndex(null)
            }}
            onDragEnd={() => { setDragIndex(null); setDragOverIndex(null) }}
            className="p-3 sm:p-3 rounded-lg space-y-3 transition-shadow"
            style={{
              background: 'var(--cream)',
              outline: dragOverIndex === i && dragIndex !== null && dragIndex !== i ? '2px dashed var(--gold-dark)' : 'none',
              opacity: dragIndex === i ? 0.5 : 1,
            }}
          >
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-center">
              <div className="flex gap-1 items-center shrink-0">
                <span
                  title="Arrastra para reordenar"
                  className="hidden sm:flex w-7 h-9 items-center justify-center text-sm select-none"
                  style={{ color: 'var(--brown-mid)', opacity: 0.5, cursor: 'grab' }}
                >
                  ⠿
                </span>
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => moveItineraryItem(i, i - 1)}
                    disabled={i === 0}
                    title="Mover arriba"
                    className="w-6 h-4 flex items-center justify-center text-xs leading-none hover:opacity-70 transition-opacity disabled:opacity-20"
                    style={{ color: 'var(--brown-mid)' }}
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItineraryItem(i, i + 1)}
                    disabled={i === config.itinerary.length - 1}
                    title="Mover abajo"
                    className="w-6 h-4 flex items-center justify-center text-xs leading-none hover:opacity-70 transition-opacity disabled:opacity-20"
                    style={{ color: 'var(--brown-mid)' }}
                  >
                    ▼
                  </button>
                </div>
              </div>
              <div className="flex gap-2 sm:contents">
                <input
                  type="time"
                  value={item.time}
                  onChange={e => updateItinerary(i, 'time', e.target.value)}
                  className="w-28 px-3 py-2 rounded-lg text-sm outline-none shrink-0"
                  style={inputStyle}
                />
                <button
                  onClick={() => removeItineraryItem(i)}
                  className="sm:hidden ml-auto w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-sm hover:opacity-70 transition-opacity"
                  style={{ color: '#dc2626' }}
                >
                  ✕
                </button>
              </div>
              <input
                type="text"
                value={item.event}
                onChange={e => updateItinerary(i, 'event', e.target.value)}
                placeholder="Descripción del evento"
                className="flex-1 px-4 py-2 rounded-lg text-sm outline-none"
                style={inputStyle}
              />
              <input
                type="text"
                value={item.note || ''}
                onChange={e => updateItinerary(i, 'note', e.target.value)}
                placeholder="Nota (opcional)"
                className="flex-1 px-4 py-2 rounded-lg text-sm outline-none"
                style={inputStyle}
              />
              <button onClick={() => removeItineraryItem(i)} className="hidden sm:block text-sm hover:opacity-70 transition-opacity shrink-0" style={{ color: '#dc2626' }}>✕</button>
            </div>
            <div className="flex flex-wrap items-center gap-3 pl-1">
              <ImageUploader
                label="Imagen de referencia"
                transform="f_auto,q_auto,w_300,c_limit"
                onUploaded={url => updateItinerary(i, 'imageUrl', url)}
              />
              {item.imageUrl && (
                <div className="relative inline-block">
                  <img src={item.imageUrl} alt="" className="w-12 h-12 rounded-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  <button
                    onClick={() => updateItinerary(i, 'imageUrl', '')}
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs"
                    style={{ background: '#dc2626', color: 'white' }}
                  >
                    ✕
                  </button>
                </div>
              )}
              <span className="text-xs" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
                Opcional — en la vista alterna reemplaza el ícono automático de esta actividad
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Cover image */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Imágenes</h2>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Galería de imágenes</label>
          <div className="mb-3">
            <ImageUploader
              label="Subir foto a la galería"
              transform="f_auto,q_auto,w_1200,c_limit"
              onUploaded={url => setConfig(prev => ({ ...prev, galleryImages: [...prev.galleryImages, url] }))}
            />
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            <input
              type="url"
              value={newGalleryUrl}
              onChange={e => setNewGalleryUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGalleryImage()}
              placeholder="o pega una URL directamente..."
              className="flex-1 min-w-[160px] px-4 py-2 rounded-lg text-sm outline-none"
              style={inputStyle}
            />
            <button onClick={addGalleryImage} className="px-4 py-2 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all shrink-0" style={{ background: 'var(--gold-dark)' }}>
              Agregar
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {config.galleryImages.map((url, i) => (
              <div key={i} className="relative group">
                <img src={url} alt="" className="w-full h-20 object-cover rounded-lg" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                <button
                  onClick={() => removeGalleryImage(i)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: '#dc2626', color: 'white' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dress code detail */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Detalle de vestimenta</h2>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Descripción</label>
          <textarea value={config.dressCodeDetail} onChange={e => updateField('dressCodeDetail', e.target.value)} rows={2} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Vestido largo para ellas, traje formal para ellos..." />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium" style={labelStyle}>Colores reservados / a evitar</label>
            <button onClick={addProhibitedColor} className="text-sm font-medium hover:opacity-80 transition-opacity" style={{ color: 'var(--gold-dark)' }}>
              + Agregar
            </button>
          </div>
          {config.prohibitedColors.length === 0 && (
            <p className="text-sm text-center py-3" style={{ color: 'var(--brown-mid)' }}>Sin colores restringidos</p>
          )}
          <div className="space-y-2">
            {config.prohibitedColors.map((c, i) => (
              <div key={i} className="flex flex-wrap gap-3 items-center">
                <input
                  type="color"
                  value={c.hex}
                  onChange={e => updateProhibitedColor(i, 'hex', e.target.value)}
                  className="w-10 h-10 rounded-lg shrink-0 cursor-pointer"
                  style={{ border: '1px solid var(--gold-light)' }}
                />
                <input
                  type="text"
                  value={c.hex}
                  onChange={e => updateProhibitedColor(i, 'hex', e.target.value)}
                  className="w-24 px-3 py-2 rounded-lg text-sm outline-none shrink-0"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={c.name}
                  onChange={e => updateProhibitedColor(i, 'name', e.target.value)}
                  placeholder="Nombre del color"
                  className="flex-1 min-w-[120px] px-4 py-2 rounded-lg text-sm outline-none"
                  style={inputStyle}
                />
                <button onClick={() => removeProhibitedColor(i)} className="text-sm hover:opacity-70 transition-opacity shrink-0" style={{ color: '#dc2626' }}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gift table */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Sugerencia de Regalos</h2>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Mensaje (déjalo vacío para ocultar la sección)</label>
          <textarea value={config.giftMessage} onChange={e => updateField('giftMessage', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Si deseas contribuir de alguna manera..." />
        </div>
      </section>

      {/* Formal notice */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <div>
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Aviso importante</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Se muestra solo en invitaciones personalizadas. Si entre los invitados de esa invitación hay al menos un niño, siempre se usa el texto principal; si son puros adultos, se usa el texto &quot;solo adultos&quot; (si está vacío, no se muestra nada).
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Título</label>
          <input type="text" value={config.noticeTitle} onChange={e => updateField('noticeTitle', e.target.value)} className={inputClass} style={inputStyle} placeholder="Cuidado del recinto" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Texto (cuando hay niños invitados)</label>
          <textarea value={config.noticeText} onChange={e => updateField('noticeText', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Con el fin de preservar este hermoso espacio..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Texto (solo adultos, sin niños)</label>
          <textarea value={config.noticeTextAdults} onChange={e => updateField('noticeTextAdults', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Con el fin de preservar este hermoso espacio..." />
        </div>
      </section>

      {/* Vista alterna (v2) */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <div>
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Vista alterna de la invitación</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Campos exclusivos del segundo diseño de invitación (botón &quot;Vista alterna&quot; en cada invitado). Déjalos vacíos para ocultar esa sección en esa vista.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Imagen principal (portada)</label>
          <div className="mb-3">
            <ImageUploader
              label="Subir imagen de portada"
              transform="f_auto,q_auto,w_1600,c_limit"
              onUploaded={url => updateField('coverImageUrl', url)}
            />
          </div>
          <input type="url" value={config.coverImageUrl} onChange={e => updateField('coverImageUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="o pega una URL directamente..." />
          {config.coverImageUrl && (
            <div className="relative inline-block mt-2">
              <img src={config.coverImageUrl} alt="Portada" className="rounded-lg h-32 object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
              <button
                onClick={() => updateField('coverImageUrl', '')}
                className="absolute top-1 right-1 w-6 h-6 rounded-full text-xs"
                style={{ background: '#dc2626', color: 'white' }}
              >
                ✕
              </button>
            </div>
          )}
          <p className="text-xs mt-1.5" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Si se deja vacía, la vista alterna usa la primera foto de la galería como portada.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Imagen de fondo — Lugar del evento</label>
          <div className="mb-3">
            <ImageUploader
              label="Subir imagen de fondo"
              transform="f_auto,q_auto,w_1600,c_limit"
              onUploaded={url => updateField('venuePhotoUrl', url)}
            />
          </div>
          <input type="url" value={config.venuePhotoUrl} onChange={e => updateField('venuePhotoUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="o pega una URL directamente..." />
          {config.venuePhotoUrl && (
            <div className="relative inline-block mt-2">
              <img src={config.venuePhotoUrl} alt="Lugar del evento" className="rounded-lg h-32 object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
              <button
                onClick={() => updateField('venuePhotoUrl', '')}
                className="absolute top-1 right-1 w-6 h-6 rounded-full text-xs"
                style={{ background: '#dc2626', color: 'white' }}
              >
                ✕
              </button>
            </div>
          )}
          <p className="text-xs mt-1.5" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Se usa como fondo de la tarjeta &quot;Lugar del evento&quot;. Si se deja vacía, se usa la 2ª foto de la galería general.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Galería (vista alterna)</label>
          <div className="mb-3">
            <ImageUploader
              label="Subir foto a la galería"
              transform="f_auto,q_auto,w_1200,c_limit"
              onUploaded={url => setConfig(prev => ({ ...prev, galleryImagesV2: [...prev.galleryImagesV2, url] }))}
            />
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            <input
              type="url"
              value={newGalleryUrlV2}
              onChange={e => setNewGalleryUrlV2(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGalleryImageV2()}
              placeholder="o pega una URL directamente..."
              className="flex-1 min-w-[160px] px-4 py-2 rounded-lg text-sm outline-none"
              style={inputStyle}
            />
            <button onClick={addGalleryImageV2} className="px-4 py-2 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all shrink-0" style={{ background: 'var(--gold-dark)' }}>
              Agregar
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {config.galleryImagesV2.map((url, i) => (
              <div key={i} className="relative group">
                <img src={url} alt="" className="w-full h-20 object-cover rounded-lg" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                <button
                  onClick={() => removeGalleryImageV2(i)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: '#dc2626', color: 'white' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Agrega tantas fotos como quieras — aparecen en una sección de galería propia de la vista alterna. Déjala vacía para ocultar esa sección.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Frase romántica (debajo del contador)</label>
          <textarea value={config.countdownQuoteText} onChange={e => updateField('countdownQuoteText', e.target.value)} rows={2} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Queremos que nuestro amor sea la historia que escribamos todos los días de nuestra vida." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Padrinos (opcional)</label>
          <input type="text" value={config.godparentsText} onChange={e => updateField('godparentsText', e.target.value)} className={inputClass} style={inputStyle} placeholder="Rodrigo Pérez y Ana Gómez" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Texto de invitación formal</label>
          <textarea value={config.formalInviteText} onChange={e => updateField('formalInviteText', e.target.value)} rows={3} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Fruto del amor y con la ilusión..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Aviso &quot;Solo adultos&quot; (déjalo vacío para ocultar)</label>
          <textarea value={config.adultsOnlyText} onChange={e => updateField('adultsOnlyText', e.target.value)} rows={2} className={inputClass + ' resize-none'} style={inputStyle} placeholder="La celebración será exclusivamente para adultos..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Link mesa de regalos</label>
          <input type="url" value={config.giftTableUrl} onChange={e => updateField('giftTableUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="https://..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Información de cuenta bancaria (se convierte en código QR)</label>
          <textarea value={config.bankAccountInfo} onChange={e => updateField('bankAccountInfo', e.target.value)} rows={2} className={inputClass + ' resize-none'} style={inputStyle} placeholder="Banco: BBVA · Cuenta: 0123456789 · CLABE: ..." />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={labelStyle}>Link de álbum compartido</label>
          <input type="url" value={config.sharedAlbumUrl} onChange={e => updateField('sharedAlbumUrl', e.target.value)} className={inputClass} style={inputStyle} placeholder="https://..." />
        </div>
      </section>

      {/* Background music */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <div>
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Música de fondo</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Se reproduce con un botón flotante dentro de la invitación (clásica o nueva). Déjalo vacío para no mostrar música.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AudioUploader
            label="Subir audio"
            onUploaded={url => updateField('backgroundMusicUrl', url)}
          />
          {config.backgroundMusicUrl && (
            <button
              onClick={() => updateField('backgroundMusicUrl', '')}
              className="text-sm hover:opacity-70 transition-opacity"
              style={{ color: '#dc2626' }}
            >
              ✕ Quitar música
            </button>
          )}
        </div>
        <input
          type="url"
          value={config.backgroundMusicUrl}
          onChange={e => updateField('backgroundMusicUrl', e.target.value)}
          className={inputClass}
          style={inputStyle}
          placeholder="o pega una URL directamente..."
        />
        {config.backgroundMusicUrl && (
          <audio controls src={config.backgroundMusicUrl} className="w-full" />
        )}
      </section>

      {/* Guest message template */}
      <section className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <div>
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Mensaje para invitados</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
            Plantilla del mensaje para copiar y enviar (ej. por WhatsApp), disponible al final del detalle de cada invitado.
            Usa <code>{'{nombre}'}</code> para el titular y <code>{'{link}'}</code> para su invitación personalizada.
          </p>
        </div>
        <textarea
          value={config.guestMessageTemplate}
          onChange={e => updateField('guestMessageTemplate', e.target.value)}
          rows={4}
          className={inputClass + ' resize-none'}
          style={inputStyle}
          placeholder="¡Hola {nombre}! Te invitamos a nuestra boda. Aquí está tu invitación: {link}"
        />
      </section>

      {error && <div className="p-4 rounded-lg text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>{error}</div>}
      {success && <div className="p-4 rounded-lg text-sm" style={{ background: '#f0fdf4', color: '#16a34a' }}>Configuración guardada correctamente</div>}

      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full py-3 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
        style={{ background: 'var(--gold-dark)' }}
      >
        {loading ? 'Guardando...' : 'Guardar configuración'}
      </button>
    </div>
  )
}
