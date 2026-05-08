import base64
import os
import json
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.backends import default_backend

def encrypt_message(message: str, key: str) -> str:
    # Ensure key is 32 bytes for AES-256
    key_bytes = key.encode().ljust(32)[:32]
    iv = os.urandom(16)
    cipher = Cipher(algorithms.AES(key_bytes), modes.CBC(iv), backend=default_backend())
    encryptor = cipher.encryptor()

    padder = padding.PKCS7(128).padder()
    padded_data = padder.update(message.encode()) + padder.finalize()

    ciphertext = encryptor.update(padded_data) + encryptor.finalize()

    # Return as base64(iv + ciphertext)
    return base64.b64encode(iv + ciphertext).decode('utf-8')

def decrypt_message(encrypted_b64: str, key: str) -> str:
    key_bytes = key.encode().ljust(32)[:32]
    data = base64.b64decode(encrypted_b64)
    iv = data[:16]
    ciphertext = data[16:]

    cipher = Cipher(algorithms.AES(key_bytes), modes.CBC(iv), backend=default_backend())
    decryptor = cipher.decryptor()

    padded_data = decryptor.update(ciphertext) + decryptor.finalize()

    unpadder = padding.PKCS7(128).unpadder()
    data = unpadder.update(padded_data) + unpadder.finalize()

    return data.decode('utf-8')
