"""Archive consent and erasure evidence without changing historical consent."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "f1a228e511ab"
down_revision = "87d1b2ea09cc"
branch_labels = None
depends_on = None


def upgrade() -> None:
    for name in ("consent_record", "erasure_record"):
        op.add_column("leads", sa.Column(name, JSONB(), nullable=True))


def downgrade() -> None:
    op.drop_column("leads", "erasure_record")
    op.drop_column("leads", "consent_record")
