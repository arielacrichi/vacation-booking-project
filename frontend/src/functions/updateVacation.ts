import vacationType from "../types/vacationType";

const updateVacation = async (
  vacationId: number,
  updates: FormData,
  userToken: string
): Promise<boolean> => {
  try {
    
    const url = `http://localhost:5000/vacation/${vacationId}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'x-auth-token': userToken 
      },
      body: updates 
    });

    // Check if the response is OK (status code 200–299)
    if (!response.ok) {
      // If not, extract the error message from the server and throw it
      const errorText = await response.text();
      throw new Error(`Failed with status ${response.status}: ${errorText}`);
    }

    return true;
  } catch (e) {
    console.error("❌ Error updating vacation:", e);
    alert('Error updating vacation');
    return false; // Let the caller know the update failed
  }
};

export default updateVacation;
