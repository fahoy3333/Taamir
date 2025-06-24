from twilio.rest import Client
from decouple import config

TWILIO_ACCOUNT_SID = config("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = config("TWILIO_AUTH_TOKEN")
TWILIO_SERVICE_SID = config("TWILIO_SERVICE_SID", default="default_service_sid")  # Ajoutez une valeur par défaut

client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

def send_verification_code(phone_number: str):
    """
    Envoie un code de vérification au numéro de téléphone spécifié via SMS.
    Retourne True si l'envoi est réussi, False sinon.
    """
    try:
        verification = client.verify.services(TWILIO_SERVICE_SID).verifications.create(
            to=phone_number,
            channel="sms"
        )
        return verification.status == "pending"  # Vérifie si le statut est "pending"
    except Exception as e:
        print(f"Erreur lors de l'envoi du code : {e}")
        return False

def verify_code(phone_number: str, code: str):
    """
    Vérifie si le code fourni est valide pour le numéro de téléphone donné.
    """
    verification_check = client.verify.services(TWILIO_SERVICE_SID).verification_checks.create(
        to=phone_number,
        code=code
    )
    return verification_check.status == "approved"
