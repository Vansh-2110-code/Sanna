"""
Sanna Web 2 - Deployment Script
Deploys the website to the production server using SSH/SFTP (paramiko).
"""
import paramiko
import os
import sys
import stat
import time

# Server config
HOST = "103.160.144.225"
PORT = 22
USER = "root"
PASSWORD = os.environ.get('DEPLOY_PASS') or input("Enter server password: ")
REMOTE_DIR = "/var/www/sanna-web"
LOCAL_DIR = os.path.dirname(os.path.abspath(__file__))

# Folders/files to exclude from upload
EXCLUDE = {
    '.git', 'node_modules', 'extracted_images', 'extracted_images_pil',
    'deploy.tar.gz', 'deploy_html.tar.gz', 'deploy_nav.tar.gz',
    'test_images.html', 'deploy.sh', 'deploy.py', '__pycache__',
    '.agents', '.vscode', '.idea', 'update_html.py',
    'old_about.html', 'package-lock.json',
    'data', 'sanna_cms_db.json'
}

EXCLUDE_EXTENSIONS = {'.pyc', '.pyo'}

def connect():
    print(f"[*] Connecting to {HOST}...")
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(HOST, PORT, USER, PASSWORD, timeout=30)
    print("[+] Connected successfully!")
    return client

def ssh_exec(client, cmd, label=""):
    if label:
        print(f"  [{label}] {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=60)
    exit_code = stdout.channel.recv_exit_status()
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    
    # Safe printing for Windows cmd/powershell
    if out:
        out_safe = out.encode('ascii', errors='replace').decode('ascii')
        print(f"    stdout: {out_safe[:500]}")
    if err and exit_code != 0:
        err_safe = err.encode('ascii', errors='replace').decode('ascii')
        print(f"    stderr: {err_safe[:500]}")
    return exit_code, out, err

def should_exclude(name):
    if name in EXCLUDE:
        return True
    _, ext = os.path.splitext(name)
    if ext in EXCLUDE_EXTENSIONS:
        return True
    if name.startswith('.'):
        return True
    return False

def upload_directory(sftp, local_path, remote_path, file_count=0):
    """Recursively upload a directory via SFTP."""
    # Ensure remote directory exists
    try:
        sftp.stat(remote_path)
    except FileNotFoundError:
        sftp.mkdir(remote_path)

    for item in os.listdir(local_path):
        if should_exclude(item):
            continue

        local_item = os.path.join(local_path, item)
        remote_item = remote_path + "/" + item

        if os.path.isdir(local_item):
            file_count = upload_directory(sftp, local_item, remote_item, file_count)
        else:
            # Upload file
            try:
                rel = os.path.relpath(local_item, LOCAL_DIR)
                try:
                    r_stat = sftp.stat(remote_item)
                    l_stat = os.stat(local_item)
                    if r_stat.st_size == l_stat.st_size and int(r_stat.st_mtime) >= int(l_stat.st_mtime):
                        continue
                except FileNotFoundError:
                    pass

                sftp.put(local_item, remote_item)
                file_count += 1
                print(f"    Uploaded: {rel}")
            except Exception as e:
                print(f"    [!] Failed to upload {local_item}: {e}")

    return file_count

def deploy():
    start = time.time()
    client = connect()

    try:
        # Step 1: Prepare remote directory
        print("\n[1/5] Preparing remote directory...")
        ssh_exec(client, f"mkdir -p {REMOTE_DIR}", "mkdir")

        # Step 2: Upload files via SFTP
        print("\n[2/5] Uploading project files...")
        sftp = client.open_sftp()
        total = upload_directory(sftp, LOCAL_DIR, REMOTE_DIR)
        sftp.close()
        print(f"    [+] Uploaded {total} files successfully!")

        # Step 3: Setup PM2 & start CMS server (Skip npm install as no dependencies are in package.json)
        print("\n[3/5] Starting CMS server...")
        ssh_exec(client, "which pm2 > /dev/null 2>&1 || npm install -g pm2", "pm2 install")
        ssh_exec(client, "pm2 stop sanna-cms 2>/dev/null; pm2 delete sanna-cms 2>/dev/null; echo 'Cleared old process'", "pm2 cleanup")
        ssh_exec(client, f"cd {REMOTE_DIR} && pm2 start server.js --name sanna-cms", "pm2 start")
        ssh_exec(client, "pm2 save", "pm2 save")

        # Step 4: Configure Nginx
        print("\n[4/5] Configuring Nginx...")
        ssh_exec(client, f"cp {REMOTE_DIR}/sannaweb_nginx.conf /etc/nginx/sites-available/sannaweb", "nginx copy")
        ssh_exec(client, "ln -sf /etc/nginx/sites-available/sannaweb /etc/nginx/sites-enabled/sannaweb", "nginx enable")
        code, out, err = ssh_exec(client, "nginx -t 2>&1", "nginx test")
        if code == 0:
            ssh_exec(client, "systemctl reload nginx", "nginx reload")
            print("    [+] Nginx configured and reloaded!")
        else:
            print(f"    [!] Nginx config test failed: {err}")

        # Step 5: Verify
        print("\n[5/5] Verifying deployment...")
        ssh_exec(client, "pm2 status", "pm2 status")
        ssh_exec(client, f"ls -la {REMOTE_DIR}/ | head -20", "file check")

        elapsed = time.time() - start
        print(f"\n{'='*50}")
        print(f"  DEPLOYMENT COMPLETE in {elapsed:.1f}s")
        print(f"  Website: https://sannainnovations.com")
        print(f"  Admin:   https://sannainnovations.com/admin/")
        print(f"{'='*50}")

    except Exception as e:
        print(f"\n[!] Deployment error: {e}")
        raise
    finally:
        client.close()

if __name__ == "__main__":
    deploy()
