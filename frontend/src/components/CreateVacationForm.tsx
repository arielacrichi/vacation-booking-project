import { useState } from 'react';
import createVacations from '../functions/createVacations';
import { useToken } from '../context/TokenContext';

const CreateVacationForm = () => {
  const { token } = useToken();
  const [formData, setFormData] = useState({
    destination: '',
    description: '',
    price: 0,
    image: null as File | null,
    startDate: '',
    endDate: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, files } = e.target as HTMLInputElement;
    if (name === 'image' && files) {
      setFormData(prev => ({ ...prev, image: files[0] }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'price' ? Number(value) : value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { destination, description, price, image, startDate, endDate } = formData;

    if (!destination || !description || !price || !image || !startDate || !endDate) {
      alert("Please fill out all fields before submitting.");
      return;
    }

    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Ensure startDate is before endDate
    if (start >= end) {
      alert("Start date must be before end date.");
      return;
    }

    // Ensure startDate and endDate are both after today's date
    if (start < now || end < now) {
      alert("Dates must be in the future.");
      return;
    }

    const payload = new FormData();
    payload.append('destination', destination);
    payload.append('description', description);
    payload.append('price', price.toString());
    payload.append('image', image); // Image file
    payload.append('startDate', startDate);
    payload.append('endDate', endDate);

    try {
      const result = await createVacations(payload, token);
      if (result) {
        alert('Vacation created!');
        setFormData({
          destination: '',
          description: '',
          price: 0,
          image: null,
          startDate: '',
          endDate: ''
        });
      }
    } catch (err) {
      console.error("Error creating vacation:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Vacation</h2>
      <input name="destination" placeholder="Destination" value={formData.destination} onChange={handleChange} />
      <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} />
      <input name="price" type="number" placeholder="Price" value={formData.price} onChange={handleChange} />
      <input name="image" type="file" accept="image/*" onChange={handleChange} />
      <input name="startDate" type="date" value={formData.startDate} onChange={handleChange} />
      <input name="endDate" type="date" value={formData.endDate} onChange={handleChange} />
      <button type="submit">Create</button>
    </form>
  );
};

export default CreateVacationForm;

