import { useState } from 'react'
import { useAppContext } from '../store/AppContext'
import MedicineCard from '../components/MedicineCard'

function Dashboard() {
  const { medicines, addMedicine, removeMedicine, updateMedicineDetails } = useAppContext();
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [timesText, setTimesText] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    addMedicine({ name, dose, timesText });
    // Clear form
    setName('');
    setDose('');
    setTimesText('');
  };
  
  const handleMedicineUpdate = (updatedMedicine) => {
    // This would need to be implemented in AppContext
    // For now, we'll just log it
    console.log('Medicine updated:', updatedMedicine);
  };
  
  const handleFetchInfo = async (medicineId, medicineInfo) => {
    // Update the medicine with the fetched details
    updateMedicineDetails(medicineId, medicineInfo);
  };
  
  return (
    <div className="page">
      <h1>Dashboard</h1>
      
      {/* Section A: Add Medicine Form */}
      <section>
        <h2>Add Medicine</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              className="input"
              placeholder="Medicine name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              aria-label="Medicine name"
            />
          </div>
          
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              className="input"
              placeholder="Dose (e.g., 10mg)"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              required
              aria-label="Medicine dose"
            />
          </div>
          
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              className="input"
              placeholder="Times (e.g., 8am, 2pm)"
              value={timesText}
              onChange={(e) => setTimesText(e.target.value)}
              required
              aria-label="Medicine times"
            />
          </div>
          
          <button 
            type="submit" 
            className="button"
            disabled={!name.trim() || !dose.trim() || !timesText.trim()}
            aria-label="Add medicine"
          >
            Add
          </button>
        </form>
      </section>
      
      {/* Section B: Medicines List */}
      <section style={{ marginTop: '20px' }}>
        <h2>Your Medicines</h2>
        
        {medicines.length === 0 ? (
          <p className="no-medicines">
            No medicines added yet. Add your first medicine above or scan a prescription.
          </p>
        ) : (
          <div className="medicine-dashboard-list">
            {medicines.map((medicine) => (
              <div key={medicine.id} className="medicine-dashboard-item">
                <div className="medicine-card-container">
                  <MedicineCard
                    medicine={medicine}
                    onUpdate={handleMedicineUpdate}
                    onFetchInfo={handleFetchInfo}
                  />
                  <button 
                    className="remove-button" 
                    onClick={() => removeMedicine(medicine.id)}
                    aria-label={`Remove ${medicine.name}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard