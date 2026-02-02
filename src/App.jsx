import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// === CONFIG ===
const API_URL = 'https://6980dd156570ee87d5108feb.mockapi.io/books';
const GITHUB_PROFILE = 'https://github.com/valera1w21';

// === SOUND, DIRECT LINK ===
const WIN_SOUND = 'https://www.myinstants.com/media/sounds/windows-95-startup.mp3';

// === ICONS ===
const WIN_LOGO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Windows_Logo_%281992-2001%29.svg/960px-Windows_Logo_%281992-2001%29.svg.png';
const GH_ICON = 'https://cdn-icons-png.flaticon.com/512/25/25231.png';
const BOOK_ICON = 'https://win98icons.alexmeub.com/icons/png/book_closed-0.png';
const TRASH_ICON = 'https://win98icons.alexmeub.com/icons/png/recycle_bin_empty-4.png';
const EDIT_ICON = 'https://win98icons.alexmeub.com/icons/png/write_wordpad-0.png';
const INFO_ICON = 'https://win98icons.alexmeub.com/icons/png/help_book_small-0.png';
const EMPTY_ICON = 'https://win98icons.alexmeub.com/icons/png/directory_explorer-0.png';

// === COMPONENT FOR ADAPTIVE BACKGROUND ===
const DynamicCover = ({ src, title }) => {
  const [bgColor, setBgColor] = useState('rgba(255, 255, 255, 1)'); 
  const imgRef = useRef(null);

  useEffect(() => {
    if (!src || src.includes('placeholder')) {
        setBgColor('rgba(255, 255, 255, 1)');
        return;
    }
    const img = new Image();
    img.crossOrigin = "Anonymous"; 
    img.src = src;
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 1; canvas.height = 1;
        ctx.drawImage(img, 0, 0, 1, 1);
        const pixelData = ctx.getImageData(0, 0, 1, 1).data;
        setBgColor(`rgba(${pixelData[0]}, ${pixelData[1]}, ${pixelData[2]}, 0.3)`);
      } catch (e) {
        setBgColor('rgba(255, 255, 255, 1)');
      }
    };
    img.onerror = () => setBgColor('rgba(240, 240, 240, 1)'); 
  }, [src]);

  return (
    <div
      className="inset-field w-full mb-2 p-1 transition-colors duration-500"
      style={{
        width: '100%', padding: '2px', marginBottom: '8px',
        backgroundColor: bgColor, 
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      <img
        ref={imgRef} src={src} alt={title}
        className="max-w-full max-h-full object-contain"
        style={{ height: '180px', width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }}
        onError={(e) => {
          e.target.src='https://via.placeholder.com/150?text=No+Image';
          setBgColor('rgba(255, 255, 255, 1)');
        }}
      />
    </div>
  );
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [isModal, setIsModal] = useState(false);
  const [infoBook, setInfoBook] = useState(null); 
  const [bsod, setBsod] = useState(false);

  const audioRef = useRef(null);

  const [form, setForm] = useState({
    id: null, title: '', author: '', coverimage: '', description: '', isFavorite: false
  });

  useEffect(() => { fetchBooks(); }, []);

  const fetchBooks = async () => {
    try {
      const res = await axios.get(API_URL);
      setBooks(res.data);
    } catch (e) { console.error("API Error"); }
  };

  // === FIXED SOUND FUNCTION ===
  const playWinSound = () => {
    try {
      // INITIALIZE AUDIO IF NEEDED
      if (!audioRef.current) {
        audioRef.current = new Audio(WIN_SOUND);
        audioRef.current.volume = 0.5;
      }

      // NO OVERLAP: STOP IF PLAYING
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // START PLAYBACK
      audioRef.current.play().catch(e => console.error("Audio play error:", e));
    } catch (e) {
      console.error("Audio error:", e);
    }
  };

  const openCreateModal = () => {
    setForm({ id: null, title: '', author: '', coverimage: '', description: '', isFavorite: false });
    setIsModal(true);
  }

  const openEditModal = (book) => {
    setForm(book);
    setIsModal(true);
  }

  const handleSave = async () => {
    if (!form.title || !form.author || !form.coverimage) {
      return alert("Error: Title, Author and Image URL are required fields!");
    }
    try {
      if (form.id) {
        await axios.put(`${API_URL}/${form.id}`, form);
      } else {
        await axios.post(API_URL, form);
      }
      setIsModal(false);
      fetchBooks();
    } catch (e) { alert("Error saving data."); }
  };

  const deleteBook = async (id) => {
    if(!window.confirm("Delete this item?")) return;
    try { await axios.delete(`${API_URL}/${id}`); fetchBooks(); } catch (e) {}
  };

  const toggleFav = async (book) => {
    try {
      await axios.put(`${API_URL}/${book.id}`, { ...book, isFavorite: !book.isFavorite });
      fetchBooks();
    } catch (e) {}
  };

  // === CSS STYLES ===
  const styles = `
    @font-face { font-family: 'PixelSans'; src: local('MS Sans Serif'), local('Tahoma'); }
    body { margin: 0; background-color: #008080; font-family: 'PixelSans', sans-serif; -webkit-font-smoothing: none; font-size: 13px; }
    .win95-window { background: #c0c0c0; border-top: 2px solid #dfdfdf; border-left: 2px solid #dfdfdf; border-right: 2px solid #000; border-bottom: 2px solid #000; box-shadow: 2px 2px 0 #000; display: flex; flex-direction: column; }
    .book-card { background: #c0c0c0; border-top: 1px solid #fff; border-left: 1px solid #fff; border-right: 1px solid #000; border-bottom: 1px solid #000; box-shadow: 1px 1px 0 #000; padding: 4px; display: flex; flex-direction: column; align-items: center; position: relative; max-width: 100%; }
    .title-bar { background: #000080; padding: 4px 3px 4px 4px; display: flex; justify-content: space-between; align-items: center; height: 24px; }
    .title-text { color: white; font-weight: bold; font-size: 13px; letter-spacing: 0.5px; margin-left: 4px; }
    .win-controls { display: flex; gap: 2px; margin-right: 2px; }
    .win-btn-small { width: 20px; height: 18px; background: #c0c0c0; border-top: 1px solid #fff; border-left: 1px solid #fff; border-right: 1px solid #000; border-bottom: 1px solid #000; box-shadow: inset -1px -1px 0 #808080; display: flex; justify-content: center; align-items: center; font-size: 11px; font-weight: bold; color: black; cursor: default; line-height: 18px; padding-bottom: 2px; }
    .menu-bar { display: flex; gap: 15px; padding: 4px 8px; margin-bottom: 2px; }
    .menu-item { color: black; cursor: default; }
    .standard-btn { background: #c0c0c0; border-top: 1px solid #fff; border-left: 1px solid #fff; border-right: 1px solid #000; border-bottom: 1px solid #000; box-shadow: inset -1px -1px 0 #808080; color: black; padding: 4px 10px; font-size: 12px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
    .standard-btn:active { border-top: 1px solid #000; border-left: 1px solid #000; border-right: 1px solid #fff; border-bottom: 1px solid #fff; box-shadow: none; padding: 5px 9px 3px 11px; }
    .inset-field { background: #fff; border-top: 1px solid #808080; border-left: 1px solid #808080; border-right: 1px solid #fff; border-bottom: 1px solid #fff; box-shadow: inset 1px 1px 0 #000; }
    .btn-icon { height: 16px; width: 16px; object-fit: contain; }
    ::-webkit-scrollbar { width: 18px; background: #dfdfdf; }
    ::-webkit-scrollbar-thumb { background: #c0c0c0; border: 1px solid #fff; border-right: 1px solid #000; border-bottom: 1px solid #000; box-shadow: inset -1px -1px 0 #808080; }
  `;

  const filteredBooks = books.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <style>{styles}</style>

      {/* BSOD */}
      {bsod && (
        <div
          onClick={() => setBsod(false)}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center cursor-none select-none"
          style={{
            background: '#0000AA', color: '#FFFFFF',
            fontFamily: "'Lucida Console', 'Courier New', monospace",
            fontSize: '18px', lineHeight: '1.4', textAlign: 'center'
          }}
        >
          <div style={{ background: '#AAAAAA', color: '#0000AA', padding: '2px 10px', fontWeight: 'bold', marginBottom: '40px' }}>Windows</div>
          <div style={{ maxWidth: '800px', textAlign: 'left', padding: '0 20px' }}>
            <p style={{ marginBottom: '20px' }}>An exception 0D has occurred at 0028:80014812 in VxD CONTOSO(03) + 00000152. This was called from 0028:80014C34 in VxD CONTOSO(03) + 00000574. It may be possible to continue normally.</p>
            <p style={{ marginBottom: '10px' }}>* Press any key to attempt to continue.</p>
            <p style={{ marginBottom: '40px' }}>* Press CTRL+ALT+DEL to restart your computer. You will lose any unsaved information in all applications.</p>
            <p className="blink-cursor">Press any key to continue</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-center min-h-screen p-5" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>

        {/* MAIN WINDOW */}
        <div className="win95-window w-full max-w-5xl flex flex-col" style={{ width: '100%', maxWidth: '1050px', height: '750px' }}>

          <div className="title-bar flex justify-between items-center">
            {/* LOGO WITH SOUND, No Overlap! */}
            <div 
              className="flex items-center cursor-pointer select-none hover:opacity-80 active:translate-y-[1px]" 
              onClick={playWinSound}
              title="Click for sound!"
            >
              <img src={WIN_LOGO} alt="" style={{ height: '20px', marginRight: '6px' }} />
              <span className="title-text font-bold text-white">My Book Archive</span>
            </div>
            
            <div className="win-controls flex gap-1">
              <div className="win-btn-small" style={{ paddingTop: '5px', cursor: 'pointer' }} onClick={() => setBsod(true)}>_</div>
              <div className="win-btn-small" style={{ fontSize: '14px', paddingBottom: '3px', cursor: 'pointer' }} onClick={() => setBsod(true)}>□</div>
              <div className="win-btn-small" style={{ fontSize: '13px', fontWeight: 'bold', paddingBottom: '1px', cursor: 'pointer' }} onClick={() => setBsod(true)}>×</div>
            </div>
          </div>

          <div className="p-1">
            <div className="menu-bar flex gap-4">
              <span className="menu-item cursor-pointer"><u>F</u>ile</span>
              <span className="menu-item cursor-pointer"><u>E</u>dit</span>
              <span className="menu-item cursor-pointer"><u>V</u>iew</span>
              <span className="menu-item cursor-pointer"><u>H</u>elp</span>
            </div>

            <div className="flex justify-between items-center bg-gray-300 p-2 border-b border-gray-500" style={{ padding: '6px 8px', borderTop: '1px solid #fff', borderBottom: '1px solid #808080', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#c0c0c0' }}>
               <div className="flex items-center gap-2">
                 <label className="text-sm">Search:</label>
                 <input
                   className="inset-field w-64 p-1 outline-none"
                   style={{ width: '250px', padding: '5px', outline: 'none', fontFamily: 'PixelSans', fontSize: '13px' }}
                   onChange={(e) => setSearch(e.target.value)}
                   placeholder="..."
                 />
                 <a href={GITHUB_PROFILE} target="_blank" rel="noreferrer" className="standard-btn ml-2" style={{ marginLeft: '10px' }}>
                   <img src={GH_ICON} alt="GH" style={{ width: '15px', height: '15px', marginRight: '6px', opacity: 0.6 }} />
                   GitHub
                 </a>
               </div>
               <button onClick={openCreateModal} className="standard-btn font-bold">
                 <img src={BOOK_ICON} alt="" style={{ height: '16px', marginRight: '6px' }} />
                 Add Book
               </button>
            </div>
          </div>

          <div className="flex-1 p-3 flex overflow-hidden" style={{ flex: 1, padding: '12px', display: 'flex', overflowX: 'hidden' }}>
            <div className="inset-field flex-1 overflow-y-auto p-4 bg-white" style={{ flex: 1, overflowY: 'auto', padding: '15px', background: 'white', overflowX: 'hidden' }}>

              {filteredBooks.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#000' }}>
                  <img src={EMPTY_ICON} style={{ width: '32px', height: '32px', marginBottom: '10px' }} alt="Empty" />
                  <span>0 objects found</span>
                </div>
              )}

              <div className="grid gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '20px' }}>
                {filteredBooks.map(book => (
                  <div key={book.id} className="book-card flex flex-col items-center">

                    <DynamicCover src={book.coverimage} title={book.title} />

                    <div className="text-center w-full mb-2 px-1" style={{ textAlign: 'center', width: '100%', marginBottom: '8px', padding: '0 5px' }}>
                      <div className="font-bold truncate" style={{ fontSize: '13px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {book.title || 'Untitled'}
                      </div>
                      <div className="text-xs text-gray-600" style={{ fontSize: '11px', color: '#444' }}>
                        {book.author || 'Unknown'}
                      </div>
                    </div>

                    <div className="flex gap-1 mt-auto w-full" style={{ display: 'flex', gap: '4px', marginTop: 'auto', width: '100%', padding: '0 2px 2px 2px' }}>
                      
                      {/* INFO BUTTON */}
                      <button onClick={(e) => {e.stopPropagation(); setInfoBook(book)}} className="standard-btn flex-1" style={{ flex: 1, padding: '4px 0' }} title="Info / Description">
                        <img src={INFO_ICON} className="btn-icon" alt="Info" />
                      </button>

                      {/* LIKE BUTTON */}
                      <button onClick={(e) => {e.stopPropagation(); toggleFav(book)}} className="standard-btn flex-1" style={{ flex: 1, padding: '4px 0' }} title="Like/Unlike">
                         {book.isFavorite ? <span className="text-red-600 text-base" style={{color:'red', fontSize:'16px'}}>♥</span> : <span className="text-base" style={{fontSize:'16px'}}>♡</span>}
                      </button>

                      {/* EDIT BUTTON */}
                      <button onClick={(e) => {e.stopPropagation(); openEditModal(book)}} className="standard-btn flex-1" style={{ flex: 1, padding: '4px 0' }} title="Edit Record">
                        <img src={EDIT_ICON} className="btn-icon" alt="Edit" />
                      </button>

                      {/* DELETE BUTTON */}
                      <button onClick={(e) => {e.stopPropagation(); deleteBook(book.id)}} className="standard-btn flex-1" style={{ flex: 1, padding: '4px 0' }} title="Delete Record">
                        <img src={TRASH_ICON} className="btn-icon" alt="Del" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="inset-field flex justify-between p-1 bg-gray-300 text-xs" style={{ borderBottom: 'none', borderLeft: 'none', borderRight: 'none', background: '#c0c0c0', padding: '4px 8px', display: 'flex', gap: '20px', fontSize: '12px' }}>
            <span>{filteredBooks.length} object(s)</span>
            <span>Ready</span>
          </div>

        </div>

        {/* === CREATE / EDIT MODAL === */}
        {isModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
            <div className="win95-window w-96 shadow-xl" style={{ width: '400px', boxShadow: '4px 4px 0 #000' }}>
              <div className="title-bar flex justify-between">
                <span className="title-text">{form.id ? 'Edit Book Properties' : 'Add New Book'}</span>
                <div className="win-btn-small" onClick={() => setIsModal(false)} style={{ fontWeight: 'bold', fontSize: '12px', paddingBottom: '2px', cursor: 'pointer' }}>×</div>
              </div>

              <div className="p-5" style={{ padding: '20px' }}>
                <div className="mb-2" style={{ marginBottom: '10px' }}>
                  <label className="block mb-1">Title:</label>
                  <input className="inset-field w-full p-1" style={{ width: '95%', padding: '4px', fontFamily: 'PixelSans' }} value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
                <div className="mb-2" style={{ marginBottom: '10px' }}>
                  <label className="block mb-1">Author:</label>
                  <input className="inset-field w-full p-1" style={{ width: '95%', padding: '4px', fontFamily: 'PixelSans' }} value={form.author} onChange={e => setForm({...form, author: e.target.value})} />
                </div>
                <div className="mb-2" style={{ marginBottom: '10px' }}>
                  <label className="block mb-1">Image URL:</label>
                  <input className="inset-field w-full p-1" style={{ width: '95%', padding: '4px', fontFamily: 'PixelSans' }} value={form.coverimage} onChange={e => setForm({...form, coverimage: e.target.value})} />
                </div>
                <div className="mb-4" style={{ marginBottom: '20px' }}>
                  <label className="block mb-1">Description:</label>
                  <textarea className="inset-field w-full p-1 h-16 resize-none" style={{ width: '95%', padding: '4px', height: '60px', fontFamily: 'PixelSans', resize: 'none' }} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                </div>

                <div className="flex justify-end gap-2" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button onClick={handleSave} className="standard-btn w-20 font-bold" style={{ width: '80px', fontWeight: 'bold' }}>Save</button>
                  <button onClick={() => setIsModal(false)} className="standard-btn w-20" style={{ width: '80px' }}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === INFO MODAL === */}
        {infoBook && (
          <div className="fixed inset-0 flex items-center justify-center z-50" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
            <div className="win95-window w-80 shadow-xl" style={{ width: '350px', boxShadow: '4px 4px 0 #000' }}>
              <div className="title-bar flex justify-between">
                <span className="title-text">Book Details</span>
                <div className="win-btn-small" onClick={() => setInfoBook(null)} style={{ fontWeight: 'bold', fontSize: '12px', paddingBottom: '2px', cursor: 'pointer' }}>×</div>
              </div>
              <div className="p-4" style={{ padding: '20px' }}>
                <div className="flex gap-4 mb-4" style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                  <div className="inset-field p-1 bg-white" style={{ background: '#fff', border: '2px solid #808080' }}>
                     <img src={infoBook.coverimage} alt="" style={{ width: '80px', height: '100px', objectFit: 'cover' }} onError={(e) => {e.target.src='https://via.placeholder.com/150?text=No+Image'}}/>
                  </div>
                  <div>
                    <div className="font-bold text-lg" style={{fontWeight: 'bold', fontSize: '14px', marginBottom: '5px'}}>{infoBook.title}</div>
                    <div className="text-gray-600 italic" style={{fontStyle: 'italic', marginBottom: '5px'}}>{infoBook.author}</div>
                  </div>
                </div>
                
                <div className="inset-field p-2 bg-white h-32 overflow-y-auto" style={{ width: '92%', height: '120px', padding: '10px', background: '#fff', overflowY: 'auto', fontFamily: 'PixelSans' }}>
                  {infoBook.description || "No description available for this item."}
                </div>

                <div className="flex justify-end mt-4" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
                  <button onClick={() => setInfoBook(null)} className="standard-btn w-20" style={{ width: '80px' }}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}