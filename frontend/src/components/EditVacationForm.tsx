import { useState, useEffect, ChangeEvent } from 'react';
import updateVacation from '../functions/updateVacation';
import { useToken } from '../context/TokenContext';
import vacationType from '../types/vacationType';

type Props = {
  vacationId: number;
  initialData: Partial<vacationType>; // The existing data to show in the form
};

const EditVacationForm = ({ vacationId, initialData }: Props) => {
  const { token } = useToken();
  const [formData, setFormData] = useState<Partial<vacationType>>(initialData);

  useEffect(() => {
    setFormData(initialData); // Load existing vacation data into the form
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? Number(value) : value
    }));
  };

  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const cleanedFormData = Object.fromEntries(
        Object.entries(formData).filter(([key, value]) => {
          if (key === "id") return false;
          const initialValue = initialData[key as keyof vacationType];

          return (
            value !== undefined &&
            value !== "" &&
            value !== initialValue
          );
        })
      );

      // ✅ Ensure start date validation even if it's not being changed
      const now = new Date();

      const startRaw = cleanedFormData.startDate as string | undefined;
      const endRaw = cleanedFormData.endDate as string | undefined;

      if (startRaw) {
        const start = new Date(startRaw);
        if (start < now) {
          alert("Start date must be in the future.");
          return;
        }
        cleanedFormData.startDate = start.toISOString().slice(0, 19).replace("T", " ");
      }
      if (endRaw) {
        const end = new Date(endRaw);

        if (end < now) {
          alert("End date must be in the future.");
          return;
        }

        if (startRaw) {
          const start = new Date(startRaw);

          if (end < start) {
            alert("Start date must be before end date.");
            return
          }
        } else {
          const initialStartDate = initialData.startDate; // assuming this is a valid date string
          if (initialStartDate) {
            const initialStart = new Date(initialStartDate);

            // Compare the end date to the existing start date
            if (end <= initialStart) {
              alert("End date must be after the start date.");
              return;
            }
          }
        }
        cleanedFormData.endDate = end.toISOString().slice(0, 19).replace("T", " ");
      }

      if (Object.keys(cleanedFormData).length === 0) {
        alert("No changes made.");
        return;
      }

      // Create FormData
      const formDataToSend = new FormData();
      for (const [key, value] of Object.entries(cleanedFormData)) {
        formDataToSend.append(key, String(value));
      }
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      const result = await updateVacation(vacationId, formDataToSend, token);
      if (result) {
        alert("Vacation updated!");
      }
    } catch (err) {
      console.error("Error updating vacation:", err);
    }
  };


  return (
    <form onSubmit={handleSubmit}>
      <h2>Edit Vacation</h2>
      <input name="destination" placeholder="Destination" value={formData.destination || ''} onChange={handleChange} />
      <textarea name="description" placeholder="Description" value={formData.description || ''} onChange={handleChange} />
      <input name="price" type="number" placeholder="Price" value={formData.price ?? ''} onChange={handleChange} />
      <input name="image" type="file" accept="image/*" onChange={handleFileChange} />
      <input name="startDate" type="date" value={formData.startDate || ''} onChange={handleChange} />
      <input name="endDate" type="date" value={formData.endDate || ''} onChange={handleChange} />
      <button type="submit">Update</button>
    </form>
  );
};

export default EditVacationForm;


