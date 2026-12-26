import {fetchWithAuth} from '../../lib/fetchWithAuth';

export interface VerificationStatus {
  verified: boolean;
  verifiedAt?: string | null;
  trustScore?: number;
  badge?: string | null;
  consentRecorded?: boolean;
  purpose?: 'face_similarity_only';
  identityVerified?: false;
  livenessVerified?: false;
}

export interface VerificationRequestFile {
  uri: string;
  type: string;
  name: string;
}

export const requestVerification = async (selfieFile: VerificationRequestFile) => {
  if (!selfieFile?.uri || !selfieFile?.type || !selfieFile?.name) {
    throw new Error('تصویر سلفی معتبر نیست');
  }

  const formData = new FormData();
  formData.append('selfie', {
    uri: selfieFile.uri,
    type: selfieFile.type,
    name: selfieFile.name,
  } as any);
  formData.append('consent', 'true');

  return fetchWithAuth('/verification/request', {
    method: 'POST',
    body: formData,
  });
};

export const getVerificationStatus = async (): Promise<VerificationStatus> =>
  fetchWithAuth('/verification/status');
