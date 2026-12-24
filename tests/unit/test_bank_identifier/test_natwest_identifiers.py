from monopoly.banks import NatWest, banks
from monopoly.banks.detector import BankDetector
from monopoly.identifiers import MetadataIdentifier


def test_natwest_detected_from_author_and_title(metadata_analyzer: BankDetector):
    # the export leaves creator and producer empty
    metadata_analyzer.metadata_identifier = MetadataIdentifier(
        format="PDF 1.7", author="National Westminster Bank plc", title="Transactions"
    )
    assert metadata_analyzer.detect_bank(banks) is NatWest


def test_other_natwest_documents_are_not_the_export(metadata_analyzer: BankDetector):
    metadata_analyzer.metadata_identifier = MetadataIdentifier(
        format="PDF 1.7", author="National Westminster Bank plc", title="Statement of Fees"
    )
    assert metadata_analyzer.detect_bank(banks) is None
