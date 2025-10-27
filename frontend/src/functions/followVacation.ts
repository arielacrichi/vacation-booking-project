const followVacation = async (userId: number, vacationId: number, token: string) => {
    try {
      const response = await fetch(`http://localhost:5000/folowing/${userId}/${vacationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
      });
  
      if (!response.ok) {
        throw new Error(`Failed to follow vacation (status ${response.status})`);
      }
  
      return await response.text(); // Response can be a simple message (e.g., "user data has been updated")
    } catch (error) {
      console.error('❌ Error following vacation:', error);
      throw error;
    }
  };
  
  export default followVacation;
  