import {requestConversationSummaryConsent} from './requestReplySuggestionConsent';

describe('conversation summary external AI consent', () => {
  it('discloses that up to 20 approved messages are sent to an external provider', () => {
    const showModal = jest.fn();
    const hideModal = jest.fn();
    const onConfirm = jest.fn();

    requestConversationSummaryConsent({showModal, hideModal, onConfirm});

    expect(showModal).toHaveBeenCalledTimes(1);
    const [title, message, buttons] = showModal.mock.calls[0] as [
      string,
      string,
      Array<{text: string; onPress: () => void}>,
    ];
    expect(title).toContain('خلاصه‌سازی');
    expect(message).toContain('حداکثر ۲۰ پیام تأییدشده');
    expect(message).toContain('هوش مصنوعی بیرونی');
    expect(onConfirm).not.toHaveBeenCalled();
    expect(buttons).toHaveLength(2);
  });

  it('does not request a summary when the user cancels', () => {
    const showModal = jest.fn();
    const hideModal = jest.fn();
    const onConfirm = jest.fn();

    requestConversationSummaryConsent({showModal, hideModal, onConfirm});
    const buttons = showModal.mock.calls[0][2] as Array<{onPress: () => void}>;
    buttons[0].onPress();

    expect(hideModal).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('requests a summary only after explicit confirmation', () => {
    const showModal = jest.fn();
    const hideModal = jest.fn();
    const onConfirm = jest.fn();

    requestConversationSummaryConsent({showModal, hideModal, onConfirm});
    const buttons = showModal.mock.calls[0][2] as Array<{onPress: () => void}>;
    buttons[1].onPress();

    expect(hideModal).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
