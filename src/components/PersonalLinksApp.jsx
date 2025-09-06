import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, ExternalLink, Bookmark } from 'lucide-react';

// Definimos las categorías con sus colores correspondientes
const CATEGORIES = {
  trabajo: { name: 'Trabajo', color: 'bg-blue-500', textColor: 'text-blue-700', bgLight: 'bg-blue-50' },
  herramientas: { name: 'Herramientas', color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50' },
  entretenimiento: { name: 'Entretenimiento', color: 'bg-purple-500', textColor: 'text-purple-700', bgLight: 'bg-purple-50' },
  redes_sociales: { name: 'Redes Sociales', color: 'bg-pink-500', textColor: 'text-pink-700', bgLight: 'bg-pink-50' },
  otros: { name: 'Otros', color: 'bg-gray-500', textColor: 'text-gray-700', bgLight: 'bg-gray-50' }
};

// Función para obtener el favicon de una URL
const getFaviconUrl = (url) => {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return 'https://www.google.com/s2/favicons?domain=example.com&sz=32';
  }
};

// Función para validar URLs
const isValidUrl = (string) => {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
};

// Función para formatear URL (agregar https:// si no lo tiene)
const formatUrl = (url) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'https://' + url;
  }
  return url;
};

export default function PersonalLinksApp() {
  // Estados principales de la aplicación
  const [links, setLinks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Estados para el formulario de agregar links
  const [newLink, setNewLink] = useState({
    title: '',
    url: '',
    category: 'otros'
  });

  // Cargar links desde localStorage al inicializar
  useEffect(() => {
    const savedLinks = localStorage.getItem('personalLinks');
    if (savedLinks) {
      try {
        setLinks(JSON.parse(savedLinks));
      } catch (error) {
        console.error('Error al cargar links desde localStorage:', error);
        // Si hay error, cargar links de ejemplo
        loadExampleLinks();
      }
    } else {
      // Si no hay datos guardados, cargar links de ejemplo
      loadExampleLinks();
    }
  }, []);

  // Función para cargar links de ejemplo
  const loadExampleLinks = () => {
    const exampleLinks = [
      { id: 1, title: 'GitHub', url: 'https://github.com', category: 'herramientas' },
      { id: 2, title: 'LinkedIn', url: 'https://linkedin.com', category: 'redes_sociales' },
      { id: 3, title: 'Netflix', url: 'https://netflix.com', category: 'entretenimiento' },
      { id: 4, title: 'Gmail', url: 'https://gmail.com', category: 'trabajo' },
      { id: 5, title: 'YouTube', url: 'https://youtube.com', category: 'entretenimiento' },
      { id: 6, title: 'Stack Overflow', url: 'https://stackoverflow.com', category: 'herramientas' },
      { id: 7, title: 'Twitter', url: 'https://twitter.com', category: 'redes_sociales' },
      { id: 8, title: 'Notion', url: 'https://notion.so', category: 'trabajo' },
      { id: 9, title: 'Spotify', url: 'https://spotify.com', category: 'entretenimiento' },
      { id: 10, title: 'Figma', url: 'https://figma.com', category: 'herramientas' }
    ];
    setLinks(exampleLinks);
    saveToStorage(exampleLinks);
  };

  // Función para guardar en localStorage
  const saveToStorage = (newLinks) => {
    try {
      localStorage.setItem('personalLinks', JSON.stringify(newLinks));
      setLinks(newLinks);
    } catch (error) {
      console.error('Error al guardar en localStorage:', error);
      // Si hay error con localStorage, al menos actualizar el estado
      setLinks(newLinks);
    }
  };

  // Función para agregar un nuevo link
  const addLink = () => {
    // Validaciones
    if (!newLink.title.trim()) {
      alert('Por favor ingresa un título');
      return;
    }
    
    if (!newLink.url.trim()) {
      alert('Por favor ingresa una URL');
      return;
    }

    const formattedUrl = formatUrl(newLink.url.trim());
    
    if (!isValidUrl(formattedUrl)) {
      alert('Por favor ingresa una URL válida');
      return;
    }

    // Verificar si ya existe un link con la misma URL
    const existingLink = links.find(link => link.url === formattedUrl);
    if (existingLink) {
      alert('Ya existe un link con esta URL');
      return;
    }

    // Crear nuevo link con ID único
    const linkToAdd = {
      id: Date.now(), // En producción podrías usar uuid
      title: newLink.title.trim(),
      url: formattedUrl,
      category: newLink.category
    };

    const updatedLinks = [...links, linkToAdd];
    saveToStorage(updatedLinks);

    // Limpiar formulario
    setNewLink({ title: '', url: '', category: 'otros' });
    setShowAddForm(false);
  };

  // Función para eliminar un link
  const deleteLink = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este link?')) {
      const updatedLinks = links.filter(link => link.id !== id);
      saveToStorage(updatedLinks);
    }
  };

  // Función para editar un link
  const editLink = (id) => {
    const linkToEdit = links.find(link => link.id === id);
    if (linkToEdit) {
      setNewLink({
        title: linkToEdit.title,
        url: linkToEdit.url,
        category: linkToEdit.category
      });
      setShowAddForm(true);
      // Eliminar el link original para reemplazarlo
      const updatedLinks = links.filter(link => link.id !== id);
      saveToStorage(updatedLinks);
    }
  };

  // Filtrar links según término de búsqueda
  const filteredLinks = links.filter(link =>
    link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    link.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Agrupar links por categoría
  const linksByCategory = filteredLinks.reduce((acc, link) => {
    if (!acc[link.category]) {
      acc[link.category] = [];
    }
    acc[link.category].push(link);
    return acc;
  }, {});

  // Función para limpiar todos los links
  const clearAllLinks = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar todos los links? Esta acción no se puede deshacer.')) {
      saveToStorage([]);
    }
  };

  // Función para exportar links
  const exportLinks = () => {
    const dataStr = JSON.stringify(links, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'personal-links.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Función para importar links
  const importLinks = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedLinks = JSON.parse(e.target.result);
          if (Array.isArray(importedLinks)) {
            const updatedLinks = [...links, ...importedLinks];
            saveToStorage(updatedLinks);
            alert(`Se importaron ${importedLinks.length} links exitosamente`);
          } else {
            alert('El archivo no tiene un formato válido');
          }
        } catch (error) {
          alert('Error al leer el archivo. Asegúrate de que sea un archivo JSON válido.');
        }
      };
      reader.readAsText(file);
    }
    // Limpiar el input para permitir importar el mismo archivo nuevamente
    event.target.value = '';
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="w-full">
        {/* Header */}
        <header className="text-center mb-4 sm:mb-6">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-4">
            <Bookmark className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Dashboard Personal</h1>
          </div>
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg">Organiza tus links favoritos por categorías</p>
        </header>

        {/* Barra de herramientas */}
        <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 lg:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center">
            {/* Buscador */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar links por título o URL..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            {/* Botones de acción */}
            <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 sm:px-6 py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base flex-1 sm:flex-none"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Agregar Link</span>
                <span className="sm:hidden">Agregar</span>
              </button>
              
              {links.length > 0 && (
                <>
                  <button
                    onClick={exportLinks}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 sm:px-6 py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="hidden sm:inline">Exportar</span>
                    <span className="sm:hidden">Exp</span>
                  </button>
                  
                  <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-6 py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors cursor-pointer text-sm sm:text-base flex-1 sm:flex-none">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                    <span className="hidden sm:inline">Importar</span>
                    <span className="sm:hidden">Imp</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={importLinks}
                      className="hidden"
                    />
                  </label>
                  
                  <button
                    onClick={clearAllLinks}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-6 py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base flex-1 sm:flex-none"
                  >
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">Limpiar Todo</span>
                    <span className="sm:hidden">Limpiar</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Formulario para agregar/editar links */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 lg:p-6 mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-3 sm:mb-4">Agregar Nuevo Link</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <input
                type="text"
                placeholder="Título del link"
                value={newLink.title}
                onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              
              <input
                type="text"
                placeholder="URL (ej: google.com)"
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              
              <select
                value={newLink.category}
                onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {Object.entries(CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>{category.name}</option>
                ))}
              </select>
            </div>
            
            <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4">
              <button
                onClick={addLink}
                className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 rounded-lg transition-colors text-sm sm:text-base flex-1 sm:flex-none"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewLink({ title: '', url: '', category: 'otros' });
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 sm:px-6 py-2 rounded-lg transition-colors text-sm sm:text-base flex-1 sm:flex-none"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Mensaje si no hay resultados */}
        {filteredLinks.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'No se encontraron links' : 'No hay links guardados'}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? 'Intenta con otro término de búsqueda' : 'Agrega tu primer link para comenzar'}
            </p>
          </div>
        )}

        {/* Grid de categorías con links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {Object.entries(linksByCategory).map(([categoryKey, categoryLinks]) => {
            const category = CATEGORIES[categoryKey];
            
            return (
              <div key={categoryKey} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Header de categoría */}
                <div className={`${category.color} text-white p-3 sm:p-4`}>
                  <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full opacity-80"></div>
                    <span className="truncate">{category.name}</span>
                    <span className="ml-auto bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs sm:text-sm flex-shrink-0">
                      {categoryLinks.length}
                    </span>
                  </h3>
                </div>

                {/* Lista de links */}
                <div className={`${category.bgLight} p-2 sm:p-3 lg:p-4 space-y-2 sm:space-y-3`}>
                  {categoryLinks.map((link) => (
                    <div
                      key={link.id}
                      className="bg-white rounded-lg p-2 sm:p-3 shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        {/* Favicon */}
                        <img
                          src={getFaviconUrl(link.url)}
                          alt=""
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-sm flex-shrink-0"
                          onError={(e) => {
                            e.target.src = 'https://www.google.com/s2/favicons?domain=example.com&sz=32';
                          }}
                        />
                        
                        {/* Información del link */}
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium ${category.textColor} truncate text-sm sm:text-base`}>
                            {link.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-gray-500 truncate">
                            {link.url.replace(/^https?:\/\//, '')}
                          </p>
                        </div>

                        {/* Botones de acción */}
                        <div className="flex gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-gray-600 hover:text-indigo-600 transition-colors"
                            title="Abrir link"
                          >
                            <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" />
                          </a>
                          <button
                            onClick={() => editLink(link.id)}
                            className="p-1 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Editar link"
                          >
                            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => deleteLink(link.id)}
                            className="p-1 text-gray-600 hover:text-red-600 transition-colors"
                            title="Eliminar link"
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer informativo */}
        <footer className="text-center mt-6 sm:mt-8 lg:mt-12 text-gray-500">
          <p className="text-sm sm:text-base">💡 Los datos se guardan localmente en tu navegador</p>
          <p className="text-xs sm:text-sm mt-1 sm:mt-2">Total de links: {links.length}</p>
        </footer>
      </div>
    </div>
  );
}
