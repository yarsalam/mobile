import React from 'react';
import {act, create} from 'react-test-renderer';
import {Modal, TouchableOpacity} from 'react-native';
import {launchCamera} from 'react-native-image-picker';
import FaceVerification from './FaceVerification';

const mockMutate = jest.fn();
const mockUseRequestVerification = jest.fn();

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
}));

jest.mock('../../api/mutations/verification/useVerification', () => ({
  useRequestVerification: () => mockUseRequestVerification(),
}));

jest.mock('../../context/MainContext', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: '#fff',
        card: '#fff',
        border: '#ccc',
        text: '#111',
      },
    },
  }),
}));

jest.mock('../GlobalText', () => ({
  __esModule: true,
  default: ({children, ...props}: any) =>
    require('react').createElement(
      require('react-native').Text,
      props,
      children,
    ),
}));

jest.mock('../AppActionButton', () =>
  ({children, onPress, ...props}: any) =>
    require('react').createElement(
      require('react-native').TouchableOpacity,
      {...props, onPress, accessibilityLabel: props.accessibilityLabel},
      children,
    ),
);

describe('FaceVerification consent flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRequestVerification.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    });
  });

  const findConsent = (tree: ReturnType<typeof create>) =>
    tree.root.findByProps({accessibilityRole: 'checkbox'});

  const findCameraButton = (tree: ReturnType<typeof create>) =>
    tree.root.findAllByType(TouchableOpacity).find(
      node =>
        node.props.children?.props?.children === 'باز کردن دوربین',
    );

  it('keeps camera confirmation disabled until consent is accepted', () => {
    let tree: ReturnType<typeof create>;

    act(() => {
      tree = create(<FaceVerification />);
    });

    const openButton = tree!.root.findByProps({
      accessibilityLabel: 'مقایسه شباهت چهره',
    });

    act(() => openButton.props.onPress());

    expect(tree!.root.findByType(Modal).props.visible).toBe(true);
    expect(findConsent(tree!).props.accessibilityState.checked).toBe(false);

    const cameraButton = findCameraButton(tree!);
    expect(cameraButton).toBeDefined();
    expect(cameraButton!.props.disabled).toBe(true);

    act(() => cameraButton!.props.onPress());

    expect(launchCamera).not.toHaveBeenCalled();
    expect(mockMutate).not.toHaveBeenCalled();

    act(() => tree!.unmount());
  });

  it('opens camera only after explicit consent and submits the captured selfie', () => {
    let cameraCallback: ((response: any) => void) | undefined;

    (launchCamera as jest.Mock).mockImplementation(
      (_options, callback) => {
        cameraCallback = callback;
      },
    );

    let tree: ReturnType<typeof create>;

    act(() => {
      tree = create(<FaceVerification />);
    });

    act(() => {
      tree!.root.findByProps({
        accessibilityLabel: 'مقایسه شباهت چهره',
      }).props.onPress();
    });

    act(() => findConsent(tree!).props.onPress());

    expect(findConsent(tree!).props.accessibilityState.checked).toBe(true);

    const cameraButton = findCameraButton(tree!);
    expect(cameraButton!.props.disabled).toBe(false);

    act(() => cameraButton!.props.onPress());

    expect(launchCamera).toHaveBeenCalledTimes(1);
    expect(tree!.root.findByType(Modal).props.visible).toBe(false);

    act(() => {
      cameraCallback?.({
        didCancel: false,
        assets: [{
          uri: 'file:///selfie.jpg',
          type: 'image/jpeg',
          fileName: 'selfie.jpg',
        }],
      });
    });

    expect(mockMutate).toHaveBeenCalledWith({
      selfieFile: {
        uri: 'file:///selfie.jpg',
        type: 'image/jpeg',
        name: 'selfie.jpg',
      },
      consent: true,
    });

    act(() => tree!.unmount());
  });

  it('resets consent when the modal is cancelled and reopened', () => {
    let tree: ReturnType<typeof create>;

    act(() => {
      tree = create(<FaceVerification />);
    });

    const openButton = tree!.root.findByProps({
      accessibilityLabel: 'مقایسه شباهت چهره',
    });

    act(() => openButton.props.onPress());
    act(() => findConsent(tree!).props.onPress());

    const cancelButton = tree!.root.findAllByType(TouchableOpacity).find(
      node => node.props.children?.props?.children === 'انصراف',
    );

    expect(cancelButton).toBeDefined();

    act(() => cancelButton!.props.onPress());

    expect(tree!.root.findByType(Modal).props.visible).toBe(false);

    act(() => openButton.props.onPress());

    expect(findConsent(tree!).props.accessibilityState.checked).toBe(false);
    expect(findCameraButton(tree!)!.props.disabled).toBe(true);

    act(() => tree!.unmount());
  });

  it('does not submit a selfie when camera capture is cancelled', () => {
    let cameraCallback: ((response: any) => void) | undefined;

    (launchCamera as jest.Mock).mockImplementation(
      (_options, callback) => {
        cameraCallback = callback;
      },
    );

    let tree: ReturnType<typeof create>;

    act(() => {
      tree = create(<FaceVerification />);
    });

    act(() => tree!.root.findByProps({
      accessibilityLabel: 'مقایسه شباهت چهره',
    }).props.onPress());

    act(() => findConsent(tree!).props.onPress());
    act(() => findCameraButton(tree!)!.props.onPress());

    act(() => {
      cameraCallback?.({didCancel: true});
    });

    expect(mockMutate).not.toHaveBeenCalled();

    act(() => tree!.unmount());
  });
});
