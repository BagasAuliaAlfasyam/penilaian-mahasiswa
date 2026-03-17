import { useRef, useEffect, useState } from 'react';
import './App.css';

const MAHASISWA_COUNT = 10;
const ASPEK_COUNT = 4;

const mahasiswas = Array.from({ length: MAHASISWA_COUNT }, (_, i) => i + 1);
const aspeks = Array.from({ length: ASPEK_COUNT }, (_, i) => i + 1);

export default function App() {
  const formRef = useRef({});
  const [notification, setNotification] = useState({
    open: false,
    type: 'success',
    message: ''
  });

  const showNotification = (type, message) => {
    setNotification({ open: true, type, message });

    window.setTimeout(() => {
      setNotification((prev) => ({ ...prev, open: false }));
    }, 2500);
  };

  useEffect(() => {
    const logPageVisit = async () => {
      try {
        const currentPath = window.location.pathname || "/";
        await fetch(`http://localhost:8000/frontend-visit?path=${encodeURIComponent(currentPath)}`, {
          method: "GET"
        });
      } catch (err) {
        // Abaikan error pas koneksi awal (misal backend blm nyala)
      }
    };
    logPageVisit();
  }, []);

  const handleChange = (aspek, mahasiswa, value) => {
    const keyAspek = `aspek_penilaian_${aspek}`;
    const keyMahasiswa = `mahasiswa_${mahasiswa}`;
    
    if (!formRef.current[keyAspek]) {
      formRef.current[keyAspek] = {};
    }
    formRef.current[keyAspek][keyMahasiswa] = Number(value);
  };

  const handleSimpan = async () => {
    const output = {};

    aspeks.forEach(aspek => {
      const keyAspek = `aspek_penilaian_${aspek}`;
      output[keyAspek] = {};
      
      mahasiswas.forEach(mahasiswa => {
        const keyMahasiswa = `mahasiswa_${mahasiswa}`;
        const nilai = formRef.current[keyAspek]?.[keyMahasiswa] || 1;
        output[keyAspek][keyMahasiswa] = nilai;
      });
    });

    console.log("Mengirim payload JSON:", JSON.stringify(output, null, 2));
    
    try {
      const res = await fetch("http://localhost:8000/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(output)
      });
      
      const resData = await res.json().catch(() => ({}));
      
      if (res.ok) {
        showNotification('success', `${resData.message || 'Berhasil disimpan!'} Cek log backend & Grafana.`);
      } else if (res.status >= 400 && res.status < 500) {
        showNotification('error', `Gagal validasi data (Error ${res.status}): ${resData.detail || 'Data tidak sesuai format.'}`);
      } else if (res.status >= 500) {
        showNotification('error', `Terjadi kendala pada Server Backend (Error ${res.status}). Tunggu sebentar.`);
      } else {
        showNotification('error', `Gagal menyimpan data dengan respons tidak dikenal: Status ${res.status}`);
      }
    } catch (err) {
      console.error("Fetch Exception:", err);
      showNotification('error', 'Tidak dapat terhubung ke Backend! Pastikan server API berjalan / Docker UP.');
    }
  };

  return (
    <div className="container" style={{ fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Aplikasi Penilaian Mahasiswa</h2>
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>
              <th style={{ padding: '10px', borderBottom: '1px solid #ccc' }}></th>
              {aspeks.map(aspek => (
                <th key={aspek} style={{ padding: '10px', borderBottom: '1px solid #ccc', fontWeight: 'normal', textAlign: 'center' }}>
                  Aspek<br/>penilaian {aspek}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mahasiswas.map(mahasiswa => (
              <tr key={mahasiswa}>
                <td style={{ padding: '15px 10px', borderBottom: '1px solid #eee' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      backgroundColor: '#ddd', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#888">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                    </div>
                    Mahasiswa {mahasiswa}
                  </div>
                </td>
                {aspeks.map(aspek => (
                  <td key={aspek} style={{ padding: '15px 10px', borderBottom: '1px solid #eee', textAlign: 'center' }}>
                    <select 
                      defaultValue={1}
                      onChange={(e) => handleChange(aspek, mahasiswa, e.target.value)}
                      style={{ padding: '5px' }}
                    >
                      {[...Array(10)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
        <button 
          onClick={handleSimpan}
          style={{ 
            backgroundColor: 'black', 
            color: 'white', 
            padding: '10px 30px', 
            border: 'none', 
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Simpan
        </button>
      </div>

      {notification.open && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            maxWidth: '360px',
            zIndex: 1000,
            backgroundColor: notification.type === 'success' ? '#0f766e' : '#b91c1c',
            color: '#ffffff',
            borderRadius: '10px',
            padding: '12px 14px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            textAlign: 'left'
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>
            {notification.type === 'success' ? 'Berhasil' : 'Gagal'}
          </div>
          <div style={{ fontSize: '14px', lineHeight: '1.4' }}>{notification.message}</div>
        </div>
      )}
    </div>
  );
}
