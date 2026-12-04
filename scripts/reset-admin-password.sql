UPDATE users 
SET password_hash = '$2a$12$U7R.TYIwbcRrqVFdA.WpNu6G0ORehUdndVf9K/XiqN.yVKrWPyeA.',
    is_active = 1,
    is_email_verified = 1 
WHERE email = 'admin@alumora.com';
