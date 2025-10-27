const unfollowVacation = async (userId: number, vacationId: number, token: string) => {
    try {
      const response = await fetch(`http://localhost:5000/folowing/${userId}/${vacationId}`, {
        method: 'DELETE',
        headers: {
          'x-auth-token': token,
        },
      });
  
      if (!response.ok) {
        throw new Error(`Failed to unfollow vacation (status ${response.status})`);
      }
  
      return await response.text(); // Response can be a simple message (e.g., "User-vacation relationship deleted successfully")
    } catch (error) {
      console.error('❌ Error unfollowing vacation:', error);
      throw error;
    }
  };
  
  export default unfollowVacation;
  