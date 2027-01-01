import {fetchWithAuth} from '../../lib/fetchWithAuth';

export interface VerificationStatus {
  verified: boolean;
  verifiedAt: string | null;
  trustScore: number;
  badge: string | null;
  consentRecorded: boolean;
  purpose: 'face_similarity_only' | string;
  identityVerified: false;
  livenessVerified: false;
}

export interface VerificationSelfieFile {
  uri: string;
  type: string;
  name: string;
}

export interface VerificationRequestPayload {
  selfieFile: VerificationSelfieFile;
  consent: true;
}

export interface VerificationRequestResponse {
  success: boolean;
  verified?: boolean;
  confidence?: number;
  message: string;
}

export const requestVerification = async ({
  selfieFile,
  consent,
}: VerificationRequestPayload): Promise<VerificationRequestResponse> => {
  if (consent !== true) {
    throw new Error('رضایت صریح برای مقایسه تصویر الزامی است');
  }

  if (!selfieFile?.uri) {
    throw new Error('تصویر سلفی انتخاب نشده است');
  }

  const formData = new FormData();
  formData.append('selfie', {
    uri: selfieFile.uri,
    type: selfieFile.type || 'image/jpeg',
    name: selfieFile.name || 'selfie.jpg',
  } as any);
  formData.append('consent', 'true');

  return fetchWithAuth('/verification/request', {
    method: 'POST',
    body: formData,
  }) as Promise<VerificationRequestResponse>;
};

export const getVerificationStatus = async (): Promise<VerificationStatus> =>
  fetchWithAuth('/verification/status') as Promise<VerificationStatus>;
