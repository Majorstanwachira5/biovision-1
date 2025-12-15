# BioVision AWS Deployment Setup

## 🚀 Infrastructure Created

### EC2 Instance
- **Name**: Biovision_trust
- **Instance ID**: i-0d1ff5d33a7c5bf8c
- **Type**: t3.medium
- **Region**: eu-west-2 (London)
- **Public IP**: 3.8.94.105
- **Public DNS**: ec2-3-8-94-105.eu-west-2.compute.amazonaws.com
- **Key Pair**: biovision-keypair
- **Security Group**: sg-0c87a5289e69eeb0c (biovision-sg)

### S3 Bucket
- **Name**: biovision-trust-media
- **Region**: eu-west-2 (London)
- **Purpose**: Media storage and static assets
- **Public Access**: Enabled for CDN

### CloudFront Distribution
- **Distribution ID**: E1KXNXTFVEECI0
- **Domain**: d1m3tgorwj7tx4.cloudfront.net
- **Origin**: biovision-trust-media.s3.eu-west-2.amazonaws.com
- **Price Class**: PriceClass_100 (cheapest option)

## 🔐 GitHub Secrets Required

Add these secrets to your GitHub repository settings:

### AWS Credentials
```
AWS_ACCESS_KEY_ID=<your-aws-access-key>
AWS_SECRET_ACCESS_KEY=<your-aws-secret-key>
```

### EC2 Connection
```
AWS_EC2_HOST=3.8.94.105
AWS_EC2_SSH_KEY=<contents-of-biovision-keypair.pem>
```

## 📁 Private Key Location
The SSH private key is saved at: `/tmp/biovision-keypair.pem`

**Important**: Copy this key to your GitHub secrets as `AWS_EC2_SSH_KEY`

## 🔧 Updated Workflows

### Backend Repository
- Updated: `/Users/mikemurango/biovision-unified-backend/.github/workflows/deploy-backend.yml`
- Now deploys to AWS EC2 instead of previous server
- Includes S3 sync and CloudFront invalidation

### Required Changes for Other Services

#### CRM Service
Update the workflow in your CRM repository to use:
- Host: `3.8.94.105`
- SSH Key: `AWS_EC2_SSH_KEY` secret
- Deploy to port 3001

#### Web Service  
Update the workflow in your web service repository to use:
- Host: `3.8.94.105`
- SSH Key: `AWS_EC2_SSH_KEY` secret
- Deploy to port 3000

## 🌐 Service Ports on EC2

- **Web Service**: Port 3000
- **CRM Service**: Port 3001  
- **Backend API**: Port 5000
- **User Service**: Port 3010
- **Media Service**: Port 5015
- **Notification Service**: Port 3002
- **Support Service**: Port 4001

## 📋 Next Steps

1. **Add GitHub Secrets**:
   ```bash
   # Copy the private key content
   cat /tmp/biovision-keypair.pem
   ```
   Add this to GitHub as `AWS_EC2_SSH_KEY`

2. **Update Repository Secrets**:
   - Go to each repository → Settings → Secrets and variables → Actions
   - Add the AWS credentials and EC2 connection details

3. **Test Deployment**:
   - Push to main branch to trigger deployment
   - Monitor GitHub Actions logs
   - Verify services are running on EC2

4. **Configure Domain** (Optional):
   - Point your domain to `3.8.94.105`
   - Update CloudFront with custom domain
   - Add SSL certificate

## 💰 Cost Optimization

- **EC2**: t3.medium (~$30/month)
- **S3**: Pay per usage (very low for media storage)
- **CloudFront**: PriceClass_100 (cheapest tier)
- **Data Transfer**: Minimal costs within same region

## 🔒 Security Notes

- SSH access restricted to port 22
- HTTP/HTTPS ports (80/443) open for web traffic
- Private key stored securely in GitHub secrets
- S3 bucket configured for public read access (CDN requirement)

## 🚨 Important Commands

### Connect to EC2
```bash
ssh -i /tmp/biovision-keypair.pem ubuntu@3.8.94.105
```

### Check Services
```bash
docker ps
sudo systemctl status docker
```

### View Logs
```bash
docker logs biovision-backend
docker logs biovision-crm
docker logs biovision-web
```
