"""Run against the fixed Galat preview with an existing, verified test teacher."""
import getpass,json,subprocess
origin='https://preview-wyu3--galat-universe.amplify.app'
email=input('Test teacher email: ').strip()
credentials=json.dumps([dict(email=email,password=getpass.getpass('Password: '))])
for action in ['rooms','preview']:
    subprocess.run(['node','tests/preview/'+action+'.mjs',origin],input=credentials,text=True,check=True)
