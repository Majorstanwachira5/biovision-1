#!/usr/bin/env node

const API_CONFIG = {
  USER_SERVICE: {
    BASE_URL: 'http://139.59.165.92:3010/api/userservice/v1',
    API_KEY: 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==',
  }
};

async function getFullRoles() {
  try {
    // Login to get token
    const loginResponse = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        login_type: 'email',
        email: 'rehemafunani@gmail.com',
        password: 'password'
      }),
    });
    
    const loginData = await loginResponse.json();
    const token = loginData.tokens.access_token;
    
    // Get roles
    const rolesResponse = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}/roles`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    
    const roles = await rolesResponse.json();
    console.log('🎭 COMPLETE ROLES FROM USER SERVICE:');
    console.log(JSON.stringify(roles, null, 2));
    
    // Get users to see role assignments
    const usersResponse = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}/users`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    
    const usersData = await usersResponse.json();
    console.log('\n👥 USERS WITH ROLES:');
    usersData.users.forEach(user => {
      console.log(`${user.email}: Role ID ${user.role_id} - ${user.role ? user.role.title : 'Unknown Role'}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  }
}

getFullRoles();