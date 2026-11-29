// =============================================
// DATA UNDANGAN - EDIT BAGIAN INI SAJA
// =============================================
const weddingData = {
  bride: "Feby",
  groom: "Jerry",
  brideFull: "Feby Rumailay",
  groomFull: "Wilkhelman Y Rompah",
  brideParents: "Bapak Yohanis Rumailay & Ibu Elsye Hetharie",
  groomParents: "Bapak Alfianus Rompah & Ibu Deti Datu Bakka",
  dateLabel: "Rabu, 17 Februari 2027",
  // Waktu WIT (UTC+9)
  dateISO: "2027-02-17T10:00:00+09:00",
  location: "GMS Masohi, Jl. Geser No. 7, Namaelo, Kec. Kota Masohi, Kabupaten Maluku Tengah, Maluku",
  mapUrl: "https://maps.app.goo.gl/5AXbygaoDnNiTaEs9?g_st=ac",
  // Isi nomor WhatsApp dengan kode negara, tanpa tanda + atau spasi.
  // Contoh format: 62812xxxxxxxx
  whatsappNumber: "",
  guestName: "Bapak/Ibu/Saudara/i"
};

// Nama tamu bisa diisi melalui URL: ?to=Nama%20Tamu
const params = new URLSearchParams(window.location.search);
const guest = params.get("to") || weddingData.guestName;
document.getElementById("guestName").textContent = guest;

const textTargets = {
  coverBride: weddingData.bride, heroBride: weddingData.bride,
  coverGroom: weddingData.groom, heroGroom: weddingData.groom,
  brideFull: weddingData.brideFull, groomFull: weddingData.groomFull,
  brideParents: weddingData.brideParents, groomParents: weddingData.groomParents
};
Object.entries(textTargets).forEach(([id, value]) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
});

const mapsQuery = encodeURIComponent(weddingData.location);
document.getElementById("mapLink").href = weddingData.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

document.getElementById("openInvitation").addEventListener("click", () => {
  const go = () => {
    document.getElementById("intro").classList.add("hidden");
    document.getElementById("invitation").classList.remove("hidden");
    window.scrollTo({top: 0, behavior: "instant"});
  };
  window.revealInvitation ? window.revealInvitation(go) : go();
});

// Countdown
const targetDate = new Date(weddingData.dateISO).getTime();
function updateCountdown() {
  const distance = targetDate - Date.now();
  const values = distance <= 0
    ? ["00", "00", "00", "00"]
    : [
        String(Math.floor(distance / 86400000)).padStart(2, "0"),
        String(Math.floor((distance % 86400000) / 3600000)).padStart(2, "0"),
        String(Math.floor((distance % 3600000) / 60000)).padStart(2, "0"),
        String(Math.floor((distance % 60000) / 1000)).padStart(2, "0")
      ];
  ["days", "hours", "minutes", "seconds"].forEach((id, i) => {
    document.getElementById(id).textContent = values[i];
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// RSVP: kirim melalui WhatsApp setelah nomor diisi pada weddingData.
document.getElementById("rsvpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!weddingData.whatsappNumber) {
    document.getElementById("formNote").textContent =
      "Nomor WhatsApp penerima RSVP belum diatur. Isi weddingData.whatsappNumber di script.js terlebih dahulu.";
    return;
  }
  const name = document.getElementById("rsvpName").value.trim();
  const status = document.getElementById("rsvpStatus").value;
  const message = document.getElementById("rsvpMessage").value.trim();
  const body = `Konfirmasi Undangan Feby %26 Jerry%0ANama: ${encodeURIComponent(name)}%0AKehadiran: ${encodeURIComponent(status)}%0AUcapan: ${encodeURIComponent(message)}`;
  window.open(`https://wa.me/${weddingData.whatsappNumber}?text=${body}`, "_blank");
});
